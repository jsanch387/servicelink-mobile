import { i18n } from '../../../i18n';
import { formatPhoneForDisplay } from '../../../utils/phone';

/** Step copy for the create-appointment wizard (UI only). */
export const CREATE_APPOINTMENT_CUSTOM_JOB_ID = '__custom_job__';

function createStepMeta(key, titleKey, subtitleKey) {
  return {
    key,
    titleKey,
    subtitleKey,
    get title() {
      return titleKey ? i18n.t(titleKey) : '';
    },
    get subtitle() {
      return subtitleKey ? i18n.t(subtitleKey) : '';
    },
  };
}

/**
 * Optimized visit flow:
 * service → pricing → add-ons → customer → location → address → vehicle
 * (optional “add another job” loops) → schedule → review
 */
export const CREATE_APPOINTMENT_STEP_META = [
  createStepMeta('service', 'bookings.create.jobTitle', 'bookings.create.jobSubtitle'),
  createStepMeta('pricing', 'bookings.create.pricingTitle', 'bookings.create.pricingSubtitle'),
  createStepMeta('addons', 'bookings.create.addonsTitle', 'bookings.create.addonsSubtitle'),
  createStepMeta('location', 'bookings.create.locationTitle', 'bookings.create.locationSubtitle'),
  createStepMeta('address', 'bookings.create.addressTitle', 'bookings.create.addressSubtitle'),
  createStepMeta('vehicle', 'bookings.create.vehicleTitle', 'bookings.create.vehicleSubtitle'),
  createStepMeta('schedule', 'bookings.create.scheduleTitle', 'bookings.create.scheduleSubtitle'),
  createStepMeta('customer', 'bookings.create.customerTitle', 'bookings.create.customerSubtitle'),
  createStepMeta('review', '', ''),
];

/** 0-based indices — keep in sync with {@link CREATE_APPOINTMENT_STEP_META} order. */
export const CREATE_APPOINTMENT_STEP = Object.freeze({
  SERVICE: 0,
  PRICING: 1,
  ADDONS: 2,
  LOCATION: 3,
  ADDRESS: 4,
  VEHICLE: 5,
  SCHEDULE: 6,
  CUSTOMER: 7,
  REVIEW: 8,
});

export const CREATE_APPOINTMENT_STEP_COUNT = CREATE_APPOINTMENT_STEP_META.length;

export const CREATE_APPOINTMENT_LAST_STEP = CREATE_APPOINTMENT_STEP_COUNT - 1;

/** Max jobs in one manual visit (UI + sequential booking create). */
export const CREATE_APPOINTMENT_MAX_JOBS = 4;

/** Returning-customer saved assets (vehicles now; pets later). */
export const PAST_ASSETS_CTA = i18n.t('bookings.create.chooseFromPastVehicles');
export const PAST_ASSETS_CHANGE = i18n.t('bookings.create.change');
export const PAST_ASSETS_SHEET_TITLE = i18n.t('bookings.create.pastVehicles');

/** Pricing and add-ons steps use their own in-card headings. */
const STEPS_WITHOUT_MAIN_TITLE = new Set([
  CREATE_APPOINTMENT_STEP.PRICING,
  CREATE_APPOINTMENT_STEP.ADDONS,
  CREATE_APPOINTMENT_STEP.REVIEW,
]);

/**
 * @param {number} step
 */
export function createAppointmentStepShowsMainTitle(step) {
  return !STEPS_WITHOUT_MAIN_TITLE.has(step);
}

/** Fallback copy when booking creation fails and the server returns no safe message. */
export const CREATE_APPOINTMENT_SUBMIT_ERROR_FALLBACK = i18n.t('bookings.create.submitError');

export function createEmptyCustomerForm() {
  return { fullName: '', email: '', phone: '' };
}

/**
 * Seeds the Customer step when "Create appointment" is launched from an existing customer's
 * profile ({@link ../../customers/screens/CustomerDetailsScreen}) so it opens already filled in.
 *
 * @param {{ fullName?: string | null; email?: string | null; phone?: string | null } | null | undefined} prefilledCustomer
 */
export function customerFormFromPrefilledCustomer(prefilledCustomer) {
  if (!prefilledCustomer) {
    return createEmptyCustomerForm();
  }
  return {
    fullName: String(prefilledCustomer.fullName ?? '').trim(),
    email: String(prefilledCustomer.email ?? '').trim(),
    phone: formatPhoneForDisplay(prefilledCustomer.phone ?? ''),
  };
}

export function createEmptyAddressForm() {
  return { street: '', unit: '', city: '', state: '', zip: '' };
}

/**
 * Seeds the Address step from a returning customer's last known booking address.
 *
 * @param {{
 *   street?: string | null;
 *   unit?: string | null;
 *   city?: string | null;
 *   state?: string | null;
 *   zip?: string | null;
 * } | null | undefined} prefilledAddress
 */
export function addressFormFromPrefilledAddress(prefilledAddress) {
  if (!prefilledAddress) {
    return createEmptyAddressForm();
  }
  const street = String(prefilledAddress.street ?? '').trim();
  if (!street) {
    return createEmptyAddressForm();
  }
  return {
    street,
    unit: String(prefilledAddress.unit ?? '').trim(),
    city: String(prefilledAddress.city ?? '').trim(),
    state: String(prefilledAddress.state ?? '')
      .trim()
      .toUpperCase()
      .slice(0, 2),
    zip: String(prefilledAddress.zip ?? '')
      .trim()
      .replace(/\D/g, '')
      .slice(0, 5),
  };
}

/**
 * @param {{ street?: string; unit?: string; city?: string; state?: string; zip?: string } | null | undefined} address
 */
/**
 * Fills the address form from a MapTiler pick. Keeps unit if the user already typed one.
 *
 * @param {{
 *   street?: string | null;
 *   city?: string | null;
 *   state?: string | null;
 *   zip?: string | null;
 *   label?: string | null;
 * } | null | undefined} location
 * @param {{ unit?: string } | null | undefined} [current]
 */
export function addressFormFromStructuredLocation(location, current) {
  const street =
    String(location?.street ?? '').trim() ||
    String(location?.label ?? '')
      .split(',')[0]
      ?.trim() ||
    '';
  return {
    street: street.slice(0, 200),
    unit: String(current?.unit ?? '').trim(),
    city: String(location?.city ?? '').trim(),
    state: String(location?.state ?? '')
      .trim()
      .toUpperCase()
      .slice(0, 2),
    zip: String(location?.zip ?? '')
      .trim()
      .replace(/\D/g, '')
      .slice(0, 5),
  };
}

export function addressFormHasStreet(address) {
  return Boolean(String(address?.street ?? '').trim());
}

export function createEmptyVehicleForm() {
  return { year: '', make: '', model: '' };
}
