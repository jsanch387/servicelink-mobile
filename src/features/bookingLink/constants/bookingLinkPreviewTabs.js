import { i18n } from '../../../i18n';

export const BOOKING_LINK_TAB_SERVICES = 'services';
export const BOOKING_LINK_TAB_GALLERY = 'gallery';
export const BOOKING_LINK_TAB_BIO = 'bio';
export const BOOKING_LINK_TAB_REVIEWS = 'reviews';

/** Live copy — call at read time so language changes apply. */
export function getBookingLinkPreviewTabs() {
  return [
    { key: BOOKING_LINK_TAB_SERVICES, label: i18n.t('nav.services') },
    { key: BOOKING_LINK_TAB_GALLERY, label: i18n.t('bookingLink.gallery') },
    { key: BOOKING_LINK_TAB_BIO, label: i18n.t('bookingLink.tabBio', 'Bio') },
    { key: BOOKING_LINK_TAB_REVIEWS, label: i18n.t('nav.reviews') },
  ];
}

export const BOOKING_LINK_PREVIEW_TABS = getBookingLinkPreviewTabs();

/** Default tab when opening the booking link preview. */
export const BOOKING_LINK_DEFAULT_TAB = BOOKING_LINK_TAB_SERVICES;
