import { i18n } from '../../../../i18n';
import { COMPLETE_VISIT_SHOW_CUSTOMER_NOTIFICATION_COPY } from './markCompleteFeatureFlags';

export const BOOKING_MARK_COMPLETE_CANCEL_LABEL = i18n.t('common.cancel');

export const BOOKING_MARK_COMPLETE_CONFIRM_LABEL = i18n.t('bookings.complete.completeVisit');

/** @typedef {'review_sms' | 'review_email' | 'no_review' | 'sms_opt_out' | null} BookingMarkCompleteHighlightVariant */

/**
 * @typedef {object} BookingMarkCompleteSheetCopy
 * @property {string} title
 * @property {string} body
 * @property {string} confirmLabel
 * @property {BookingMarkCompleteHighlightVariant} highlightVariant
 * @property {string} [highlightTitle]
 * @property {string} [highlightBody]
 */

/**
 * @param {{
 *   showReviewSmsMessage?: boolean;
 *   showReviewInviteMessage?: boolean;
 *   showNoReviewInviteMessage?: boolean;
 *   showSmsOptOutMessage?: boolean;
 *   showReviewInvite?: boolean;
 * } | null | undefined} modalCopy
 * @returns {BookingMarkCompleteSheetCopy}
 */
export function getBookingMarkCompleteSheetCopy(modalCopy) {
  const confirmLabel = i18n.t('bookings.complete.completeVisit');

  if (!COMPLETE_VISIT_SHOW_CUSTOMER_NOTIFICATION_COPY) {
    return {
      title: i18n.t('bookings.complete.completeThisVisit'),
      highlightVariant: null,
      body: i18n.t('bookings.complete.calendarSimple'),
      confirmLabel,
    };
  }

  const includesReviewLink = modalCopy?.showReviewInvite !== false;

  if (modalCopy?.showReviewSmsMessage) {
    return {
      title: i18n.t('bookings.complete.completeThisVisit'),
      highlightVariant: 'review_sms',
      highlightTitle: i18n.t('bookings.complete.wellTextCustomer'),
      highlightBody: includesReviewLink
        ? i18n.t('bookings.complete.theyGetTextReceiptReview')
        : i18n.t('bookings.complete.theyGetTextReceipt'),
      body: i18n.t('bookings.complete.calendarBody'),
      confirmLabel,
    };
  }

  if (modalCopy?.showReviewInviteMessage) {
    return {
      title: i18n.t('bookings.complete.completeThisVisit'),
      highlightVariant: 'review_email',
      highlightTitle: i18n.t('bookings.complete.wellEmailCustomer'),
      highlightBody: includesReviewLink
        ? i18n.t('bookings.complete.theyGetEmailReceiptReview')
        : i18n.t('bookings.complete.theyGetEmailReceipt'),
      body: i18n.t('bookings.complete.calendarBody'),
      confirmLabel,
    };
  }

  if (modalCopy?.showSmsOptOutMessage) {
    return {
      title: i18n.t('bookings.complete.completeThisVisit'),
      highlightVariant: 'sms_opt_out',
      highlightTitle: i18n.t('bookings.complete.optedOutTexts'),
      highlightBody: i18n.t('bookings.complete.optedOutBody'),
      body: i18n.t('bookings.complete.calendarBody'),
      confirmLabel,
    };
  }

  if (modalCopy?.showNoReviewInviteMessage) {
    return {
      title: i18n.t('bookings.complete.completeThisVisit'),
      highlightVariant: 'no_review',
      highlightTitle: i18n.t('bookings.complete.noReviewRequest'),
      highlightBody: i18n.t('bookings.complete.noReviewRequestBody'),
      body: i18n.t('bookings.complete.calendarBody'),
      confirmLabel,
    };
  }

  return {
    title: i18n.t('bookings.complete.completeThisVisit'),
    highlightVariant: null,
    body: i18n.t('bookings.complete.calendarSimple'),
    confirmLabel,
  };
}
