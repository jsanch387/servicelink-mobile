const STORAGE_OBJECT_PUBLIC = '/storage/v1/object/public/';
const STORAGE_RENDER_PUBLIC = '/storage/v1/render/image/public/';

const COVER_RENDER_WIDTH = 1080;
const COVER_RENDER_QUALITY = 70;
const LOGO_RENDER_SIZE = 256;
const GALLERY_THUMB_SIZE = 640;
const LIGHTBOX_WIDTH = 1200;

/**
 * @param {string} value
 * @returns {string | null}
 */
function leaveLocalPreviewUrl(value) {
  if (
    value.startsWith('blob:') ||
    value.startsWith('data:') ||
    value.startsWith('file:') ||
    value.startsWith('content:') ||
    value.startsWith('ph:') ||
    value.startsWith('assets-library:')
  ) {
    return value;
  }
  return null;
}

/**
 * @param {URL} url
 */
function stripNumericVersion(url) {
  const version = url.searchParams.get('v');
  if (version && /^\d+$/.test(version)) {
    url.searchParams.delete('v');
  }
}

/**
 * Build one Supabase render URL. A URL that is already rendered is returned unchanged,
 * aside from dropping a numeric cache-buster. Local picker URLs are left alone.
 *
 * @param {string | null | undefined} src
 * @param {Record<string, string | number>} params
 * @returns {string | null}
 */
export function getBookingImageDisplayUrl(src, params) {
  const value = String(src ?? '').trim();
  if (!value) return null;
  const local = leaveLocalPreviewUrl(value);
  if (local) return local;

  try {
    const url = new URL(value);
    stripNumericVersion(url);
    if (url.pathname.includes(STORAGE_RENDER_PUBLIC)) return url.toString();
    if (!url.pathname.includes(STORAGE_OBJECT_PUBLIC)) return value;
    url.pathname = url.pathname.replace(STORAGE_OBJECT_PUBLIC, STORAGE_RENDER_PUBLIC);
    url.search = '';
    for (const [key, param] of Object.entries(params)) {
      url.searchParams.set(key, String(param));
    }
    return url.toString();
  } catch {
    return value;
  }
}

/**
 * @param {string | null | undefined} src
 * @returns {string | null}
 */
export function getCoverDisplayUrl(src) {
  return getBookingImageDisplayUrl(src, {
    width: COVER_RENDER_WIDTH,
    quality: COVER_RENDER_QUALITY,
  });
}

/**
 * @param {string | null | undefined} src
 * @returns {string | null}
 */
export function getLogoDisplayUrl(src) {
  return getBookingImageDisplayUrl(src, {
    width: LOGO_RENDER_SIZE,
    height: LOGO_RENDER_SIZE,
    resize: 'cover',
    quality: COVER_RENDER_QUALITY,
  });
}

/**
 * @param {string | null | undefined} src
 * @returns {string | null}
 */
export function getGalleryThumbUrl(src) {
  return getBookingImageDisplayUrl(src, {
    width: GALLERY_THUMB_SIZE,
    height: GALLERY_THUMB_SIZE,
    resize: 'cover',
    quality: COVER_RENDER_QUALITY,
  });
}

/**
 * Width alone would crop a landscape photo into a tall strip. Contain keeps the aspect.
 *
 * @param {string | null | undefined} src
 * @returns {string | null}
 */
export function getGalleryLightboxUrl(src) {
  return getBookingImageDisplayUrl(src, {
    width: LIGHTBOX_WIDTH,
    resize: 'contain',
    quality: COVER_RENDER_QUALITY,
  });
}
