import { i18n } from '../../../../i18n';

export const BOOKING_SERVICE_TYPE_MOBILE = 'mobile';
export const BOOKING_SERVICE_TYPE_SHOP = 'shop';
export const BOOKING_SERVICE_TYPE_BOTH = 'both';

/** Live copy — call at read time so language changes apply. */
export function getBookingServiceTypeOptions() {
  return [
    { key: BOOKING_SERVICE_TYPE_MOBILE, label: i18n.t('bookingLink.mobile', 'Mobile') },
    { key: BOOKING_SERVICE_TYPE_SHOP, label: i18n.t('bookingLink.shop', 'Shop') },
    { key: BOOKING_SERVICE_TYPE_BOTH, label: i18n.t('bookingLink.both', 'Both') },
  ];
}

export const BOOKING_SERVICE_TYPE_OPTIONS = getBookingServiceTypeOptions();

export const BOOKING_DEFAULT_LANGUAGE_EN = 'en';
export const BOOKING_DEFAULT_LANGUAGE_ES = 'es';

/** Live copy — call at read time so language changes apply. */
export function getBookingDefaultLanguageOptions() {
  return [
    { key: BOOKING_DEFAULT_LANGUAGE_EN, label: i18n.t('account.languageEnglish') },
    { key: BOOKING_DEFAULT_LANGUAGE_ES, label: i18n.t('bookingLink.spanishLanguage') },
  ];
}

export const BOOKING_DEFAULT_LANGUAGE_OPTIONS = getBookingDefaultLanguageOptions();

export function getBookingServiceTypeDescription(serviceType) {
  switch (serviceType) {
    case BOOKING_SERVICE_TYPE_SHOP:
      return i18n.t(
        'bookingLink.serviceTypeShop',
        'They come to you. No address needed from the customer.',
      );
    case BOOKING_SERVICE_TYPE_BOTH:
      return i18n.t(
        'bookingLink.serviceTypeBoth',
        'Customers pick mobile or shop when they book.',
      );
    case BOOKING_SERVICE_TYPE_MOBILE:
    default:
      return i18n.t(
        'bookingLink.serviceTypeMobile',
        'You go to them. Customers enter their address when booking.',
      );
  }
}

export function bookingServiceTypeShowsShopAddress(serviceType) {
  return serviceType === BOOKING_SERVICE_TYPE_SHOP || serviceType === BOOKING_SERVICE_TYPE_BOTH;
}

export function bookingServiceTypeShowsServiceArea(serviceType) {
  return serviceType === BOOKING_SERVICE_TYPE_MOBILE || serviceType === BOOKING_SERVICE_TYPE_BOTH;
}
