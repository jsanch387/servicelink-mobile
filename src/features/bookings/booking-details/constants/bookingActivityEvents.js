import { i18n } from '../../../../i18n';

/**
 * Canonical customer-update catalog for a booking.
 */

/**
 * @typedef {'text' | 'email'} BookingActivityChannel
 */

/**
 * @typedef {object} BookingActivityEventDef
 * @property {import('@expo/vector-icons').IconProps['name']} icon
 * @property {string} title
 * @property {BookingActivityChannel} channel
 */

/**
 * @typedef {'sent' | 'sending' | 'failed'} BookingActivityOutcome
 */

/**
 * @typedef {object} BookingActivityEvent
 * @property {string} key
 * @property {import('@expo/vector-icons').IconProps['name']} icon
 * @property {string} title
 * @property {BookingActivityOutcome} outcome
 * @property {string} statusLine
 * @property {string} [at]
 * @property {string} [whenLabel]
 * @property {boolean} [optedOut]
 * @property {BookingActivityChannel} channel
 */

function activityDef(icon, titleKey, channel) {
  return {
    icon,
    titleKey,
    channel,
    get title() {
      return i18n.t(titleKey);
    },
  };
}

/** @type {Record<string, BookingActivityEventDef>} */
export const BOOKING_ACTIVITY_EVENT_DEFS = {
  'confirmation-email': activityDef('checkmark-done', 'bookings.activityConfirmation', 'email'),
  'confirmation-sms': activityDef('checkmark-done', 'bookings.activityConfirmation', 'text'),
  'reminder-email': activityDef('alarm', 'bookings.activityReminder', 'email'),
  'reminder-sms': activityDef('alarm', 'bookings.activityReminder', 'text'),
  'on-the-way': activityDef('navigate', 'bookings.onTheWay', 'text'),
  'job-started': activityDef('play', 'bookings.jobStarted', 'text'),
  'work-finished': activityDef('flag', 'bookings.jobDone', 'text'),
  'cancellation-email': activityDef('close-circle', 'bookings.activityCancellation', 'email'),
  'receipt-sms': activityDef('receipt', 'bookings.activityReceipt', 'text'),
  'review-email': activityDef('star', 'bookings.reviewRequest', 'email'),
  'review-sms': activityDef('star', 'bookings.reviewRequest', 'text'),
};

export const BOOKING_ACTIVITY_SMS_SUCCESS_STATUSES = ['queued', 'sent', 'delivered'];

export const BOOKING_ACTIVITY_SMS_FAILED_STATUSES = ['failed', 'undelivered', 'skipped_opt_out'];

/** Production `sms_messages.type` → catalog key. */
export const BOOKING_ACTIVITY_SMS_TYPE_TO_KEY = {
  booking_confirmation: 'confirmation-sms',
  booking_reminder: 'reminder-sms',
  reminder: 'reminder-sms',
  on_the_way: 'on-the-way',
  job_started: 'job-started',
  work_finished: 'work-finished',
  job_completed: 'receipt-sms',
};
