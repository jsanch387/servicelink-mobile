import { i18n } from '../../../../i18n';
import {
  BOOKING_LINK_GALLERY_MAX_IMAGES_FREE,
  BOOKING_LINK_GALLERY_MAX_IMAGES_PRO,
} from './galleryLayout';

/**
 * App Store–safe copy for gallery limits (no "Upgrade" / Pro product language).
 *
 * @param {number} [freeLimit]
 */
export function bookingLinkGalleryAccessCopy(freeLimit = BOOKING_LINK_GALLERY_MAX_IMAGES_FREE) {
  return {
    alertTitle: i18n.t('bookingLink.galleryLimitReached'),
    alertMessage: i18n.t('bookingLink.galleryLimitMessage', { limit: freeLimit }),
    inlineHint: i18n.t('bookingLink.galleryUsedAll', { limit: freeLimit }),
    inlineHintAction: i18n.t('home.signInOnTheWeb'),
    addFullSubtitle: i18n.t('bookingLink.galleryAddFullSubtitle', { limit: freeLimit }),
  };
}

export { BOOKING_LINK_GALLERY_MAX_IMAGES_FREE, BOOKING_LINK_GALLERY_MAX_IMAGES_PRO };
