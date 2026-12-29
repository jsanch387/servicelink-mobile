import { i18n } from '../../../i18n';

/** Longest edge stored for a new logo. The preview still requests 256. */
export const STORED_LOGO_MAX_EDGE = 512;
/** Longest edge stored for a new cover or gallery photo. The preview still requests a smaller size. */
export const STORED_COVER_MAX_EDGE = 1600;
export const STORED_GALLERY_MAX_EDGE = 1600;
/** Stored JPEG and WebP quality. Display transforms apply their own quality on top. */
export const STORED_JPEG_QUALITY = 0.85;
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export function getPrepareImageError() {
  return i18n.t(
    'bookingLink.prepareImageError',
    'Could not prepare this image for upload. Try a different photo.',
  );
}

export function getFileTooLargeError() {
  return i18n.t('bookingLink.photoTooLarge', 'This photo is over 10MB. Choose a smaller one.');
}

export function getUnsupportedImageError() {
  return i18n.t('bookingLink.unsupportedImage', 'Use a JPEG, PNG, WebP, or HEIC photo.');
}

export const PREPARE_IMAGE_ERROR = getPrepareImageError();
export const FILE_TOO_LARGE_ERROR = getFileTooLargeError();
export const UNSUPPORTED_IMAGE_ERROR = getUnsupportedImageError();

/**
 * @param {string | null | undefined} mimeType
 * @param {string | null | undefined} [nameOrUri]
 * @returns {'image/jpeg' | 'image/png' | 'image/webp' | 'image/heic' | null}
 */
export function detectStoredImageMime(mimeType, nameOrUri) {
  const mime = String(mimeType ?? '')
    .toLowerCase()
    .split(';')[0]
    .trim();
  if (mime === 'image/jpg') return 'image/jpeg';
  if (mime === 'image/heif' || mime === 'image/heic') return 'image/heic';
  if (mime === 'image/png' || mime === 'image/webp' || mime === 'image/jpeg') return mime;

  const hint = String(nameOrUri ?? '').toLowerCase();
  if (hint.includes('.png')) return 'image/png';
  if (hint.includes('.webp')) return 'image/webp';
  if (hint.includes('.heic') || hint.includes('.heif')) return 'image/heic';
  if (hint.includes('.jpg') || hint.includes('.jpeg')) return 'image/jpeg';
  return null;
}

/**
 * @param {'logo' | 'banner' | 'portfolio'} kind
 */
export function maxEdgeForBookingImage(kind) {
  if (kind === 'logo') return STORED_LOGO_MAX_EDGE;
  if (kind === 'banner') return STORED_COVER_MAX_EDGE;
  return STORED_GALLERY_MAX_EDGE;
}

/**
 * @param {'image/jpeg' | 'image/png' | 'image/webp' | 'image/heic'} mimeType
 * @param {'logo' | 'banner' | 'portfolio'} kind
 * @returns {'image/jpeg' | 'image/png' | 'image/webp'}
 */
function outputMimeFor(mimeType, kind) {
  if (kind === 'logo' && (mimeType === 'image/png' || mimeType === 'image/webp')) {
    return mimeType;
  }
  return 'image/jpeg';
}

/**
 * Decides the stored size and format. Does not enlarge.
 * Gallery and cover are JPEG. Logos keep PNG or WebP so transparency survives.
 *
 * @param {{ width: number, height: number, mimeType: string, kind: 'logo' | 'banner' | 'portfolio' }} input
 */
export function planStoredBookingImage(input) {
  const sourceMime = detectStoredImageMime(input.mimeType) ?? 'image/jpeg';
  const outputMime = outputMimeFor(sourceMime, input.kind);
  const width = Math.max(1, Math.round(Number(input.width) || 1));
  const height = Math.max(1, Math.round(Number(input.height) || 1));
  const longEdge = Math.max(width, height);
  const maxEdge = maxEdgeForBookingImage(input.kind);
  const scale = longEdge > maxEdge ? maxEdge / longEdge : 1;
  const passthrough = scale === 1 && outputMime === sourceMime;

  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    mimeType: outputMime,
    quality: passthrough || outputMime === 'image/png' ? undefined : STORED_JPEG_QUALITY,
    passthrough,
  };
}

/**
 * @param {'image/jpeg' | 'image/png' | 'image/webp'} mimeType
 */
export function extensionForStoredMime(mimeType) {
  if (mimeType === 'image/png') return 'png';
  if (mimeType === 'image/webp') return 'webp';
  return 'jpg';
}
