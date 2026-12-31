import { i18n } from '../../../../i18n';

/** Status copy shown while a booking is being created. */
export const SUBMIT_STATUS_COPY = {
  get submitting() {
    return i18n.t('bookings.create.submitting');
  },
  get saving() {
    return i18n.t('bookings.create.savingCustomer');
  },
  get calendar() {
    return i18n.t('bookings.create.addingToCalendar');
  },
  get notifying() {
    return i18n.t('bookings.create.notifyingCustomer');
  },
  get confirming() {
    return i18n.t('bookings.create.confirming');
  },
  get finishing() {
    return i18n.t('bookings.create.finishingUp');
  },
};

/**
 * @param {{ shouldNotifyCustomer?: boolean }} [options]
 * @returns {string[]}
 */
export function buildSubmitStatusMessages({ shouldNotifyCustomer = false } = {}) {
  return [
    SUBMIT_STATUS_COPY.submitting,
    SUBMIT_STATUS_COPY.saving,
    SUBMIT_STATUS_COPY.calendar,
    shouldNotifyCustomer ? SUBMIT_STATUS_COPY.notifying : SUBMIT_STATUS_COPY.confirming,
    SUBMIT_STATUS_COPY.finishing,
  ];
}
