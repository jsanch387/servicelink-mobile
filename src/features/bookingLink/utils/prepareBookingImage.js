import { File } from 'expo-file-system';
import {
  MAX_UPLOAD_BYTES,
  detectStoredImageMime,
  extensionForStoredMime,
  getFileTooLargeError,
  getPrepareImageError,
  getUnsupportedImageError,
  maxEdgeForBookingImage,
  planStoredBookingImage,
} from './prepareBookingImagePlan';

/**
 * @param {string} uri
 * @param {number | null | undefined} hintedSize
 * @returns {number | null}
 */
function resolveFileSize(uri, hintedSize) {
  if (typeof hintedSize === 'number' && hintedSize > 0) return hintedSize;
  try {
    const size = new File(uri).size;
    if (typeof size === 'number' && size > 0) return size;
  } catch {
    /* A content URI can be unreadable until the image loader opens it. */
  }
  return null;
}

function saveFormatFor(SaveFormat, mimeType) {
  if (mimeType === 'image/png') return SaveFormat.PNG;
  if (mimeType === 'image/webp') return SaveFormat.WEBP;
  return SaveFormat.JPEG;
}

function releaseImage(image) {
  try {
    image?.release?.();
  } catch {
    /* Already released. */
  }
}

/**
 * Shrinks one new logo, cover, or gallery photo.
 * A failed shrink returns no file, so the caller must not upload the original.
 *
 * @param {{
 *   uri: string,
 *   mimeType?: string | null,
 *   fileSize?: number | null,
 *   width?: number | null,
 *   height?: number | null,
 *   kind: 'logo' | 'banner' | 'portfolio',
 * }} input
 * @returns {Promise<{ success: true, uri: string, mimeType: string, extension: string } | { success: false, error: string }>}
 */
export async function prepareBookingImageForUpload(input) {
  const uri = String(input.uri ?? '').trim();
  if (!uri) return { success: false, error: getPrepareImageError() };

  const sourceMime = detectStoredImageMime(input.mimeType, uri);
  if (!sourceMime) return { success: false, error: getUnsupportedImageError() };

  const size = resolveFileSize(uri, input.fileSize);
  if (size != null && size > MAX_UPLOAD_BYTES) {
    return { success: false, error: getFileTooLargeError() };
  }

  const hintedLong = Math.max(Number(input.width) || 0, Number(input.height) || 0);
  const maxEdge = maxEdgeForBookingImage(input.kind);
  const outputWouldMatch =
    input.kind === 'logo'
      ? sourceMime === 'image/png' || sourceMime === 'image/webp' || sourceMime === 'image/jpeg'
      : sourceMime === 'image/jpeg';
  if (sourceMime !== 'image/heic' && outputWouldMatch && hintedLong > 0 && hintedLong <= maxEdge) {
    return {
      success: true,
      uri,
      mimeType:
        sourceMime === 'image/png' || sourceMime === 'image/webp' ? sourceMime : 'image/jpeg',
      extension: extensionForStoredMime(
        sourceMime === 'image/png' || sourceMime === 'image/webp' ? sourceMime : 'image/jpeg',
      ),
    };
  }

  let rendered = null;
  let resized = null;
  try {
    const manipulator = require('expo-image-manipulator');
    const { ImageManipulator, SaveFormat } = manipulator;
    const limitDecode = hintedLong === 0 || hintedLong > maxEdge;
    const context = ImageManipulator.manipulate(
      uri,
      limitDecode ? { maxWidth: maxEdge, maxHeight: maxEdge } : undefined,
    );
    rendered = await context.renderAsync();
    const plan = planStoredBookingImage({
      width: rendered.width,
      height: rendered.height,
      mimeType: sourceMime,
      kind: input.kind,
    });

    let image = rendered;
    if (!plan.passthrough) {
      const next = ImageManipulator.manipulate(rendered);
      if (plan.width >= plan.height) next.resize({ width: plan.width });
      else next.resize({ height: plan.height });
      resized = await next.renderAsync();
      image = resized;
    }

    const saved = await image.saveAsync({
      format: saveFormatFor(SaveFormat, plan.mimeType),
      ...(plan.quality == null ? {} : { compress: plan.quality }),
    });
    if (!saved?.uri) return { success: false, error: getPrepareImageError() };

    return {
      success: true,
      uri: saved.uri,
      mimeType: plan.mimeType,
      extension: extensionForStoredMime(plan.mimeType),
    };
  } catch {
    return { success: false, error: getPrepareImageError() };
  } finally {
    releaseImage(resized);
    releaseImage(rendered);
  }
}
