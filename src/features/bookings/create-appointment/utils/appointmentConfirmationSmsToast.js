import { i18n } from '../../../../i18n';
import { isValidEmailFormat } from '../../../../utils/email';
import { CUSTOMER_SMS_TOASTS_ENABLED } from '../../../sms/constants/customerSmsHold';
import { SMS_SKIP_REASON_NOT_ELIGIBLE } from '../../../sms/constants/smsMessageTypes';
import { bookingCustomerPhoneDigits } from './ownerBookingFieldFormats';

const SMS_SKIP_TOAST_KEYS = {
  no_phone: 'bookings.create.couldNotNotifyNoPhone',
  invalid_number: 'bookings.create.couldNotNotifyInvalidPhone',
  not_configured: 'bookings.create.savedSmsNotSetup',
  sms_opt_out: 'bookings.create.couldNotNotifyOptOut',
  carrier_opt_out: 'bookings.create.couldNotNotifyStop',
  error: 'bookings.create.couldNotNotify',
  duplicate: 'bookings.create.alreadyNotified',
};

/**
 * @param {string | null | undefined} email
 * @returns {boolean}
 */
function hasCustomerEmail(email) {
  return isValidEmailFormat(email);
}

/**
 * @param {string | null | undefined} reason
 * @returns {string}
 */
function smsSkipToastMessage(reason) {
  const key = (reason && SMS_SKIP_TOAST_KEYS[reason]) || SMS_SKIP_TOAST_KEYS.error;
  return i18n.t(key);
}

/**
 * Non-blocking confirmation feedback after a booking is created (screen stays simple).
 *
 * Deliberately channel-agnostic on success: the server picks email, SMS, or both,
 * so naming a channel here can contradict what actually went out.
 *
 * `smsEnabled` should be this owner's runtime SMS access
 * (`useCustomerSmsAccess().canUseSms`); when false the owner never sees texting copy.
 *
 * @param {{
 *   success: (msg: string) => void;
 *   sms: (msg: string, opts?: { type?: string }) => void;
 * }} toast
 * @param {string | null | undefined} customerPhone
 * @param {string | null | undefined} customerEmail
 * @param {{ sent?: boolean; reason?: string | null } | null | undefined} serverSms
 * @param {{ smsEnabled?: boolean }} [options]
 */
export function showAppointmentConfirmationSmsToast(
  toast,
  customerPhone,
  customerEmail,
  serverSms,
  { smsEnabled = CUSTOMER_SMS_TOASTS_ENABLED } = {},
) {
  const hasEmail = hasCustomerEmail(customerEmail);
  const hasPhone = Boolean(bookingCustomerPhoneDigits(customerPhone));

  if (!hasPhone && !hasEmail) {
    return;
  }

  // An email on file is the server's baseline confirmation, so the customer hears
  // from us whatever happens with SMS.
  if (hasEmail) {
    toast.success(i18n.t('bookings.create.customerNotified'));
    return;
  }

  // Phone only — SMS is the sole channel, so its outcome decides what we can claim.
  if (!smsEnabled) {
    return;
  }

  if (!serverSms || typeof serverSms !== 'object') {
    return;
  }

  if (serverSms.sent === true) {
    toast.success(i18n.t('bookings.create.customerNotified'));
    return;
  }

  if (serverSms.reason === SMS_SKIP_REASON_NOT_ELIGIBLE) {
    return;
  }

  toast.sms(smsSkipToastMessage(serverSms.reason), { type: 'info' });
}
