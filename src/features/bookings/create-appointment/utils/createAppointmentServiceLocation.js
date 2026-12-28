import { i18n } from '../../../../i18n';
import {
  BOOKING_SERVICE_TYPE_BOTH,
  BOOKING_SERVICE_TYPE_MOBILE,
  BOOKING_SERVICE_TYPE_SHOP,
} from '../../../bookingLink/edit/constants/bookingLinkBookingTab';

export const CREATE_APPOINTMENT_LOCATION_MOBILE = BOOKING_SERVICE_TYPE_MOBILE;
export const CREATE_APPOINTMENT_LOCATION_SHOP = BOOKING_SERVICE_TYPE_SHOP;

export const CREATE_APPOINTMENT_LOCATION_OPTIONS = [
  {
    key: CREATE_APPOINTMENT_LOCATION_MOBILE,
    titleKey: 'bookings.create.mobileService',
    subtitleKey: 'bookings.create.mobileServiceBody',
    get title() {
      return i18n.t('bookings.create.mobileService');
    },
    get subtitle() {
      return i18n.t('bookings.create.mobileServiceBody');
    },
  },
  {
    key: CREATE_APPOINTMENT_LOCATION_SHOP,
    titleKey: 'bookings.create.atYourShop',
    subtitleKey: 'bookings.create.atYourShopBody',
    get title() {
      return i18n.t('bookings.create.atYourShop');
    },
    get subtitle() {
      return i18n.t('bookings.create.atYourShopBody');
    },
  },
];

/**
 * Owners with mobile-only or shop-only skip the picker; `both` shows Mobile vs Shop.
 * @param {string | null | undefined} businessServiceMode UI mode from {@link serviceLocationFromProfile}
 */
export function isCreateAppointmentLocationStepSkipped(businessServiceMode) {
  return businessServiceMode !== BOOKING_SERVICE_TYPE_BOTH;
}

/**
 * @param {string | null | undefined} businessServiceMode
 * @returns {'mobile' | 'shop' | null}
 */
export function getDefaultAppointmentLocationType(businessServiceMode) {
  if (businessServiceMode === BOOKING_SERVICE_TYPE_SHOP) {
    return CREATE_APPOINTMENT_LOCATION_SHOP;
  }
  if (businessServiceMode === BOOKING_SERVICE_TYPE_MOBILE) {
    return CREATE_APPOINTMENT_LOCATION_MOBILE;
  }
  return null;
}

/** @param {'mobile' | 'shop' | null | undefined} appointmentLocationType */
export function isLocationStepComplete(appointmentLocationType) {
  return (
    appointmentLocationType === CREATE_APPOINTMENT_LOCATION_MOBILE ||
    appointmentLocationType === CREATE_APPOINTMENT_LOCATION_SHOP
  );
}

/**
 * Shop mailing address only. Never fall back to the mobile serving city/state/ZIP.
 * @param {{
 *   shopStreetAddress?: string,
 *   shopUnit?: string,
 *   shopCity?: string,
 *   shopState?: string,
 *   shopZip?: string,
 * }} serviceLocation
 */
export function addressFormFromBusinessShopLocation(serviceLocation) {
  return {
    street: String(serviceLocation?.shopStreetAddress ?? '').trim(),
    unit: String(serviceLocation?.shopUnit ?? '').trim(),
    city: String(serviceLocation?.shopCity ?? '').trim(),
    state: String(serviceLocation?.shopState ?? '').trim(),
    zip: String(serviceLocation?.shopZip ?? '').trim(),
  };
}

/** @param {'mobile' | 'shop' | null | undefined} appointmentLocationType */
export function isCreateAppointmentAddressStepSkipped(appointmentLocationType) {
  return appointmentLocationType === CREATE_APPOINTMENT_LOCATION_SHOP;
}

/** @param {'mobile' | 'shop' | null | undefined} appointmentLocationType */
export function getCreateAppointmentAddressStepCopy(appointmentLocationType) {
  return {
    title: i18n.t('bookings.create.serviceAddress'),
    subtitle: i18n.t('bookings.create.serviceAddressBody'),
  };
}

/** @param {'mobile' | 'shop' | null | undefined} appointmentLocationType */
export function getCreateAppointmentReviewAddressTitle(appointmentLocationType) {
  return appointmentLocationType === CREATE_APPOINTMENT_LOCATION_SHOP
    ? i18n.t('bookings.create.shopAddress')
    : i18n.t('bookings.create.serviceAddress');
}

/**
 * Maps wizard location to API / analytics field.
 * @param {'mobile' | 'shop' | null | undefined} appointmentLocationType
 */
export function appointmentLocationTypeForApi(appointmentLocationType) {
  return appointmentLocationType === CREATE_APPOINTMENT_LOCATION_SHOP ? 'shop' : 'mobile';
}
