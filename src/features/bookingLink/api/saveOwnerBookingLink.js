import { i18n } from '../../../i18n';
import { sanitizeBusinessSpecialties } from '../../../constants/businessSpecialties';
import { canonicalizeBusinessType } from '../../../constants/businessTypes';
import { supabase } from '../../../lib/supabase';
import { normalizePhoneForDatabase } from '../../../utils/phone';
import { prepareBookingImageForUpload } from '../utils/prepareBookingImage';
import { buildServiceArea, normalizeBusinessZip } from '../utils/serviceArea';
import {
  BUSINESS_IMAGES_BUCKET,
  isBusinessPortfolioStoragePath,
  normalizeStoredBusinessImagePath,
} from '../utils/storagePath';

const STORAGE_CACHE_CONTROL = '31536000';

const MEDIA_BUCKET = BUSINESS_IMAGES_BUCKET;

/**
 * Persists booking link text fields and optional logo/cover/gallery updates.
 * Prefer building arguments with `buildSaveBookingLinkTextVariables` (`utils/bookingLinkTextSave`).
 *
 * Gallery (when `input.gallery` is set): upload new files first, then replace `business_images` rows
 * and reconcile storage (web parity — see product spec).
 *
 * @param {object} input
 * @param {string} input.userId
 * @param {string} input.businessId
 * @param {string} input.businessName
 * @param {string} input.businessType
 * @param {string[] | null | undefined} [input.specialties]
 * @param {string} input.city
 * @param {string} input.state
 * @param {string} input.zip
 * @param {string} input.bio
 * @param {string} input.phoneInput
 * @param {Record<string, string>} [input.social_media]
 * @param {string} input.service_location_mode
 * @param {string | null} input.shop_street_address
 * @param {string | null} input.shop_unit
 * @param {string | null} [input.shop_city]
 * @param {string | null} [input.shop_state]
 * @param {string | null} [input.shop_zip]
 * @param {string[]} input.public_booking_locales
 * @param {string} input.public_booking_default_locale
 * @param {boolean} [input.booking_policy_enabled]
 * @param {string | null} [input.booking_policy_text]
 * @param {string | null | undefined} [input.logoImageUri]
 * @param {string | null | undefined} [input.coverImageUri]
 * @param {string | null | undefined} [input.previousLogoPath]
 * @param {string | null | undefined} [input.previousBannerPath]
 * @param {{ existingOrderedStoragePaths: string[], newLocalUrisOrdered: string[] } | undefined} [input.gallery]
 * @returns {Promise<void>}
 */
export async function saveOwnerBookingLink(input) {
  const {
    userId,
    businessId,
    businessName,
    businessType,
    specialties,
    city,
    state,
    zip,
    bio,
    phoneInput,
    social_media,
    service_location_mode,
    shop_street_address,
    shop_unit,
    shop_city,
    shop_state,
    shop_zip,
    public_booking_locales,
    public_booking_default_locale,
    booking_policy_enabled,
    booking_policy_text,
    logoImageUri,
    coverImageUri,
    previousLogoPath,
    previousBannerPath,
    gallery,
  } = input;

  if (!userId || !businessId) {
    throw new Error(i18n.t('bookingLink.missingAccount', 'Missing account or business profile.'));
  }

  let name = String(businessName ?? '').trim();
  let type = canonicalizeBusinessType(businessType) ?? String(businessType ?? '').trim();
  const specialtiesToStore = sanitizeBusinessSpecialties(specialties);

  if (!name || !type) {
    const { data: existing, error: existingErr } = await supabase
      .from('business_profiles')
      .select('business_name,business_type')
      .eq('id', businessId)
      .maybeSingle();
    if (existingErr) {
      throw new Error(
        existingErr.message ??
          i18n.t('bookingLink.couldNotLoadProfileForSave', 'Could not load profile for save'),
      );
    }
    if (!name) name = String(existing?.business_name ?? '').trim();
    if (!type) type = String(existing?.business_type ?? '').trim();
  }

  if (!name) {
    throw new Error(i18n.t('bookingLink.businessNameRequiredError', 'Business name is required.'));
  }
  if (!type) {
    throw new Error(i18n.t('bookingLink.businessTypeRequiredError', 'Business type is required.'));
  }

  const serviceArea = buildServiceArea(city, state);
  const businessZip = normalizeBusinessZip(zip) || null;
  const phoneDb = normalizePhoneForDatabase(phoneInput);
  const bioText = String(bio ?? '').trim();

  const [logoResult, bannerResult] = await Promise.all([
    logoImageUri
      ? replaceBusinessImage({
          businessId,
          image: logoImageUri,
          kind: 'logo',
          previousPathHint: previousLogoPath,
        })
      : Promise.resolve(null),
    coverImageUri
      ? replaceBusinessImage({
          businessId,
          image: coverImageUri,
          kind: 'banner',
          previousPathHint: previousBannerPath,
        })
      : Promise.resolve(null),
  ]);

  /** New portfolio paths uploaded this save (rolled back if profile update fails). */
  let uploadedPortfolioPaths = [];
  if (gallery) {
    const uris = gallery.newLocalUrisOrdered ?? [];
    if (uris.length) {
      try {
        uploadedPortfolioPaths = await uploadPortfolioBatch(businessId, uris);
      } catch (e) {
        await Promise.all([
          logoResult ? safeDeleteStorageObject(logoResult.storagePath) : Promise.resolve(),
          bannerResult ? safeDeleteStorageObject(bannerResult.storagePath) : Promise.resolve(),
        ]);
        throw e;
      }
    }
  }

  const existingGalleryPaths = filterPortfolioPathsForBusiness(
    businessId,
    gallery?.existingOrderedStoragePaths ?? [],
  );
  const finalGalleryPaths = gallery ? [...existingGalleryPaths, ...uploadedPortfolioPaths] : [];

  const updateRow = {
    business_name: name,
    business_type: type,
    specialties: specialtiesToStore,
    service_area: serviceArea,
    business_zip: businessZip,
    bio: bioText || null,
    phone_number_call: phoneDb,
    social_media: social_media && typeof social_media === 'object' ? social_media : {},
    service_location_mode,
    shop_street_address,
    shop_unit,
    shop_city,
    shop_state,
    shop_zip,
    public_booking_locales,
    public_booking_default_locale,
    booking_policy_enabled:
      Boolean(booking_policy_enabled) && Boolean(String(booking_policy_text ?? '').trim()),
    booking_policy_text: String(booking_policy_text ?? '').trim() || null,
    updated_at: new Date().toISOString(),
    ...(logoResult ? { logo_path: logoResult.storagePath } : {}),
    ...(bannerResult ? { banner_path: bannerResult.storagePath } : {}),
  };

  const { error: updateError } = await supabase
    .from('business_profiles')
    .update(updateRow)
    .eq('id', businessId);

  if (updateError) {
    await Promise.all([
      logoResult ? safeDeleteStorageObject(logoResult.storagePath) : Promise.resolve(),
      bannerResult ? safeDeleteStorageObject(bannerResult.storagePath) : Promise.resolve(),
      ...uploadedPortfolioPaths.map((p) => safeDeleteStorageObject(p)),
    ]);
    throw new Error(
      updateError.message ?? i18n.t('bookingLink.couldNotSaveProfile', 'Could not save profile'),
    );
  }

  await Promise.all([
    logoResult?.previousPath ? safeDeleteStorageObject(logoResult.previousPath) : Promise.resolve(),
    bannerResult?.previousPath
      ? safeDeleteStorageObject(bannerResult.previousPath)
      : Promise.resolve(),
  ]);

  if (gallery) {
    try {
      await reconcileGalleryImagesStrict({
        businessId,
        finalOrderedPaths: finalGalleryPaths,
      });
    } catch (e) {
      await Promise.all(uploadedPortfolioPaths.map((p) => safeDeleteStorageObject(p)));
      throw e;
    }
  }
}

function filterPortfolioPathsForBusiness(businessId, paths) {
  const out = [];
  for (const raw of paths) {
    const p = normalizeStoredBusinessImagePath(raw);
    if (isBusinessPortfolioStoragePath(businessId, p)) {
      out.push(p);
    }
  }
  return out;
}

/**
 * Web `updateImages` parity: delete orphaned storage, wipe rows, insert ordered rows.
 * Storage delete failure aborts before any DB write.
 */
async function reconcileGalleryImagesStrict({ businessId, finalOrderedPaths }) {
  const { data: currentRows, error: fetchErr } = await supabase
    .from('business_images')
    .select('storage_path')
    .eq('business_id', businessId);
  if (fetchErr) {
    throw new Error(
      fetchErr.message ?? i18n.t('bookingLink.couldNotLoadGallery', 'Could not load gallery'),
    );
  }

  const currentPaths = (currentRows ?? [])
    .map((r) => normalizeStoredBusinessImagePath(r?.storage_path))
    .filter((p) => isBusinessPortfolioStoragePath(businessId, p));

  const newSet = new Set(finalOrderedPaths);
  const pathsToDelete = currentPaths.filter((p) => !newSet.has(p));

  if (pathsToDelete.length) {
    const { error: storageDelErr } = await supabase.storage
      .from(MEDIA_BUCKET)
      .remove(pathsToDelete);
    if (storageDelErr) {
      throw new Error(storageDelErr.message ?? i18n.t('errors.couldNotRemoveGallery'));
    }
  }

  const { error: delDbErr } = await supabase
    .from('business_images')
    .delete()
    .eq('business_id', businessId);
  if (delDbErr) {
    throw new Error(delDbErr.message ?? i18n.t('errors.couldNotUpdateGallery'));
  }

  if (!finalOrderedPaths.length) {
    return;
  }

  const rows = finalOrderedPaths.map((storage_path, position) => ({
    business_id: businessId,
    storage_path,
    position,
  }));

  const { error: insErr } = await supabase.from('business_images').insert(rows);
  if (insErr) {
    const { error: rollbackErr } = await supabase.storage
      .from(MEDIA_BUCKET)
      .remove(finalOrderedPaths);
    if (rollbackErr) {
      throw new Error(
        i18n.t('bookingLink.couldNotSaveGalleryCleanup', {
          saveError:
            insErr.message ?? i18n.t('bookingLink.couldNotSaveGallery', 'Could not save gallery'),
          cleanupError: rollbackErr.message ?? '',
        }),
      );
    }
    throw new Error(
      insErr.message ?? i18n.t('bookingLink.couldNotSaveGallery', 'Could not save gallery'),
    );
  }
}

/**
 * All-or-nothing uploads for one save batch (web `uploadPortfolio` parity).
 *
 * @param {string} businessId
 * @param {string[]} uris
 * @returns {Promise<string[]>} storage paths in order
 */
async function uploadPortfolioBatch(businessId, images) {
  const prepared = [];
  for (const image of images) {
    const result = await prepareBookingImageForUpload({
      ...pickedImageFields(image),
      kind: 'portfolio',
    });
    if (!result.success) {
      throw new Error(result.error);
    }
    prepared.push(result);
  }

  const uploaded = [];
  try {
    for (const image of prepared) {
      const storagePath = `businesses/${businessId}/portfolio/${makeFileId()}.${image.extension}`;
      const fileData = await loadImageArrayBuffer(image.uri);
      const { error: uploadError } = await supabase.storage
        .from(MEDIA_BUCKET)
        .upload(storagePath, fileData, {
          cacheControl: STORAGE_CACHE_CONTROL,
          contentType: image.mimeType,
          upsert: false,
        });
      if (uploadError) {
        throw new Error(
          uploadError.message ??
            i18n.t('bookingLink.couldNotUploadGallery', 'Could not upload gallery image'),
        );
      }
      uploaded.push(storagePath);
    }
    return uploaded;
  } catch (e) {
    for (const p of uploaded) {
      await safeDeleteStorageObject(p);
    }
    throw e instanceof Error
      ? e
      : new Error(i18n.t('bookingLink.couldNotUploadGallery', 'Could not upload gallery image'));
  }
}

async function replaceBusinessImage({ businessId, image, kind, previousPathHint }) {
  const { data: currentRow, error: currentRowError } = await supabase
    .from('business_profiles')
    .select(kind === 'logo' ? 'logo_path' : 'banner_path')
    .eq('id', businessId)
    .maybeSingle();
  if (currentRowError) {
    throw new Error(currentRowError.message ?? `Could not read current ${kind} image`);
  }

  const prepared = await prepareBookingImageForUpload({
    ...pickedImageFields(image),
    kind,
  });
  if (!prepared.success) {
    throw new Error(prepared.error);
  }

  const dbPath = kind === 'logo' ? currentRow?.logo_path : currentRow?.banner_path;
  const previousPath = normalizeStoredBusinessImagePath(dbPath ?? previousPathHint);
  const storagePath = `businesses/${businessId}/${kind}/${makeFileId()}.${prepared.extension}`;
  const fileData = await loadImageArrayBuffer(prepared.uri);

  const { error: uploadError } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(storagePath, fileData, {
      cacheControl: STORAGE_CACHE_CONTROL,
      contentType: prepared.mimeType,
      upsert: false,
    });
  if (uploadError) {
    throw new Error(
      uploadError.message ??
        i18n.t('bookingLink.couldNotUploadImage', {
          kind,
          defaultValue: 'Could not upload {{kind}} image',
        }),
    );
  }

  return { storagePath, previousPath };
}

/**
 * @param {string | { uri?: string, mimeType?: string, fileSize?: number, width?: number, height?: number }} image
 */
function pickedImageFields(image) {
  if (typeof image === 'string') return { uri: image };
  return {
    uri: image?.uri,
    mimeType: image?.mimeType,
    fileSize: image?.fileSize,
    width: image?.width,
    height: image?.height,
  };
}

async function loadImageArrayBuffer(uri) {
  const response = await fetch(uri);
  if (!response.ok) {
    throw new Error(i18n.t('bookingLink.couldNotReadImage', 'Could not read selected image'));
  }
  return response.arrayBuffer();
}

async function safeDeleteStorageObject(path) {
  const normalized = normalizeStoredBusinessImagePath(path);
  if (!normalized) return;
  try {
    await supabase.storage.from(MEDIA_BUCKET).remove([normalized]);
  } catch {
    /* best-effort */
  }
}

function makeFileId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
