import { i18n } from '../../../../i18n';

export const BOOKING_LINK_EDIT_TAB_PHOTOS = 'photos';
export const BOOKING_LINK_EDIT_TAB_DETAILS = 'details';
export const BOOKING_LINK_EDIT_TAB_BOOKING = 'booking';
export const BOOKING_LINK_EDIT_TAB_CONTACT = 'contact';

/** Live copy — call at read time so language changes apply. */
export function getBookingLinkEditTabs() {
  return [
    { key: BOOKING_LINK_EDIT_TAB_PHOTOS, label: i18n.t('bookingLink.tabPhotos', 'Photos') },
    { key: BOOKING_LINK_EDIT_TAB_DETAILS, label: i18n.t('bookingLink.tabDetails', 'Details') },
    { key: BOOKING_LINK_EDIT_TAB_BOOKING, label: i18n.t('bookingLink.tabBooking', 'Booking') },
    { key: BOOKING_LINK_EDIT_TAB_CONTACT, label: i18n.t('bookingLink.contact') },
  ];
}

export const BOOKING_LINK_EDIT_TABS = getBookingLinkEditTabs();

export const BOOKING_LINK_EDIT_DEFAULT_TAB = BOOKING_LINK_EDIT_TAB_PHOTOS;
