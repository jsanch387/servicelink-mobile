import { i18n } from '../../../i18n';
import { CUSTOMER_SMS_TOASTS_ENABLED } from '../../sms/constants/customerSmsHold';
import {
  SMS_SKIP_REASON_CARRIER_OPT_OUT,
  SMS_SKIP_REASON_NOT_ELIGIBLE,
  SMS_SKIP_REASON_OPT_OUT,
  isSilentSmsSkipReason,
} from '../../sms/constants/smsMessageTypes';
import { BOOKING_ACTION } from '../constants/jobStatus';

export const ON_THE_WAY_SUCCESS_SMS = i18n.t('bookings.notifiedOnTheWay');
export const ON_THE_WAY_SUCCESS_STATE_ONLY = i18n.t('bookings.markedOnTheWay');
export const JOB_STARTED_SUCCESS_SMS = i18n.t('bookings.notifiedJobStarted');
export const JOB_STARTED_SUCCESS_STATE_ONLY = i18n.t('bookings.jobStarted');
export const JOB_STARTED_SMS_SOFT_NOTE = i18n.t('bookings.jobStartedCouldntText');
export const WORK_FINISHED_SUCCESS_SMS = i18n.t('bookings.notifiedFinished');
export const WORK_FINISHED_SUCCESS_STATE_ONLY = i18n.t('bookings.markedDone');
export const WORK_FINISHED_SMS_SOFT_NOTE = i18n.t('bookings.markedDoneCouldntText');
export const JOB_COMPLETED_SUCCESS_SMS = i18n.t('bookings.notifiedInvoice');
export const JOB_COMPLETED_SUCCESS_EMAIL = i18n.t('bookings.notifiedInvoice');
export const JOB_COMPLETED_SUCCESS_SMS_RECEIPT_ONLY = i18n.t('bookings.notifiedReceipt');
export const JOB_COMPLETED_SUCCESS_EMAIL_RECEIPT_ONLY = i18n.t('bookings.notifiedReceipt');
export const JOB_COMPLETED_SUCCESS_STATE_ONLY = i18n.t('bookings.visitComplete');
export const JOB_COMPLETED_SMS_SOFT_NOTE = i18n.t('bookings.markedCompleteCouldntText');

const SMS_SKIP_KEYS = {
  no_phone: 'bookings.noPhoneNotTexted',
  invalid_number: 'bookings.invalidPhoneNotTexted',
  not_configured: 'bookings.couldntSendText',
  [SMS_SKIP_REASON_NOT_ELIGIBLE]: 'bookings.couldntSendText',
  [SMS_SKIP_REASON_OPT_OUT]: 'bookings.optedOutUpdated',
  [SMS_SKIP_REASON_CARRIER_OPT_OUT]: 'bookings.optedOutStopUpdated',
  error: 'bookings.couldntSendText',
};

const EMAIL_SKIP_KEYS = {
  no_email: 'bookings.couldntEmailNoEmail',
  duplicate: 'bookings.couldntEmailDuplicate',
  not_configured: 'bookings.couldntEmailNotSetup',
  error: 'bookings.couldntEmail',
};

/**
 * @param {string | null | undefined} reason
 * @returns {string}
 */
export function smsSkipMessage(reason) {
  const key = (reason && SMS_SKIP_KEYS[reason]) || SMS_SKIP_KEYS.error;
  return i18n.t(key);
}

/**
 * @param {string | null | undefined} reason
 * @returns {string}
 */
export function emailSkipMessage(reason) {
  const key = (reason && EMAIL_SKIP_KEYS[reason]) || EMAIL_SKIP_KEYS.error;
  return i18n.t(key);
}

/**
 * Soft skip toast from `sms.reason`. Duplicate is silent. Missing reason is not toasted here.
 *
 * @param {ReturnType<import('../../../components/ui').useToast>} toast
 * @param {string | null | undefined} reason
 * @returns {boolean} whether a skip toast was shown
 */
function toastSmsSkipIfNeeded(toast, reason) {
  if (!CUSTOMER_SMS_TOASTS_ENABLED) {
    return false;
  }
  if (!reason || isSilentSmsSkipReason(reason)) {
    return false;
  }
  toast.sms(smsSkipMessage(reason), { type: 'info' });
  return true;
}

/**
 * @param {ReturnType<import('../../../components/ui').useToast>} toast
 * @param {string} action
 * @param {{
 *   smsSent: boolean;
 *   smsReason: string | null;
 *   emailSent?: boolean;
 *   emailReason?: string | null;
 * }} res
 * @param {{ includeReviewLink?: boolean }} [options]
 */
export function showBookingActionToasts(toast, action, res, options = {}) {
  if (action === BOOKING_ACTION.ON_THE_WAY) {
    if (CUSTOMER_SMS_TOASTS_ENABLED && res.smsSent) {
      toast.sms(i18n.t('bookings.notifiedOnTheWay'), { type: 'success' });
      return;
    }
    toast.success(i18n.t('bookings.markedOnTheWay'));
    toastSmsSkipIfNeeded(toast, res.smsReason);
    return;
  }

  if (action === BOOKING_ACTION.JOB_STARTED) {
    if (CUSTOMER_SMS_TOASTS_ENABLED && res.smsSent) {
      toast.sms(i18n.t('bookings.notifiedJobStarted'), { type: 'success' });
      return;
    }
    if (CUSTOMER_SMS_TOASTS_ENABLED) {
      if (toastSmsSkipIfNeeded(toast, res.smsReason)) {
        return;
      }
      if (isSilentSmsSkipReason(res.smsReason)) {
        toast.success(i18n.t('bookings.jobStarted'));
        return;
      }
      toast.info(i18n.t('bookings.jobStartedCouldntText'));
      return;
    }
    toast.success(i18n.t('bookings.jobStarted'));
    return;
  }

  if (action === BOOKING_ACTION.WORK_FINISHED) {
    if (isSilentSmsSkipReason(res.smsReason)) {
      return;
    }
    if (CUSTOMER_SMS_TOASTS_ENABLED && res.smsSent) {
      toast.sms(i18n.t('bookings.notifiedFinished'), { type: 'success' });
      return;
    }
    if (CUSTOMER_SMS_TOASTS_ENABLED) {
      if (toastSmsSkipIfNeeded(toast, res.smsReason)) {
        return;
      }
      toast.info(i18n.t('bookings.markedDoneCouldntText'));
      return;
    }
    toast.success(i18n.t('bookings.markedDone'));
    return;
  }

  if (action === BOOKING_ACTION.JOB_COMPLETED) {
    const includeReviewLink = options.includeReviewLink !== false;

    if (CUSTOMER_SMS_TOASTS_ENABLED && res.smsSent) {
      toast.sms(
        i18n.t(includeReviewLink ? 'bookings.notifiedInvoice' : 'bookings.notifiedReceipt'),
        { type: 'success' },
      );
      return;
    }
    if (res.emailSent) {
      toast.email(
        i18n.t(includeReviewLink ? 'bookings.notifiedInvoice' : 'bookings.notifiedReceipt'),
        { type: 'success' },
      );
      return;
    }

    if (toastSmsSkipIfNeeded(toast, res.smsReason)) {
      return;
    }

    toast.success(i18n.t('bookings.visitComplete'));
  }
}
