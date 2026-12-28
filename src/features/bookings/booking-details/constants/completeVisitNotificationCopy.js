import { i18n } from '../../../../i18n';
import { COMPLETE_VISIT_SHOW_CUSTOMER_NOTIFICATION_COPY } from './markCompleteFeatureFlags';

/**
 * Customer notification copy for complete visit — no phone numbers or emails in UI.
 *
 * @param {{
 *   showReviewSms?: boolean;
 *   showReviewEmail?: boolean;
 *   showReviewInvite?: boolean;
 *   smsOptedOut?: boolean;
 * }} p
 * @returns {{ visible: boolean; message: string; iconName: 'chatbubble-ellipses-outline' | 'mail-outline' | 'information-circle-outline' }}
 */
export function getCompleteVisitFollowUpMessage(p) {
  if (!COMPLETE_VISIT_SHOW_CUSTOMER_NOTIFICATION_COPY) {
    return {
      visible: false,
      message: '',
      iconName: 'information-circle-outline',
    };
  }

  const includesReviewLink = p.showReviewInvite !== false;

  if (p.showReviewSms) {
    return {
      visible: true,
      message: includesReviewLink
        ? i18n.t('bookings.complete.wellTextReceiptReview')
        : i18n.t('bookings.complete.wellTextReceipt'),
      iconName: 'chatbubble-ellipses-outline',
    };
  }

  if (p.showReviewEmail) {
    return {
      visible: true,
      message: includesReviewLink
        ? i18n.t('bookings.complete.wellEmailReceiptReview')
        : i18n.t('bookings.complete.wellEmailReceipt'),
      iconName: 'mail-outline',
    };
  }

  if (p.smsOptedOut) {
    return {
      visible: true,
      message: i18n.t('bookings.complete.optedOutWontNotify'),
      iconName: 'information-circle-outline',
    };
  }

  return {
    visible: true,
    message: i18n.t('bookings.complete.noContactWontNotify'),
    iconName: 'information-circle-outline',
  };
}

/**
 * Confirms the appointment itself. Deliberately says nothing about texting or
 * emailing: the server decides what actually goes out, so claiming a channel
 * here can be wrong (and means nothing to owners who can't text).
 *
 * @returns {string}
 */
export function getCompleteVisitSuccessDetail() {
  return i18n.t('bookings.complete.successDetail');
}

/**
 * @param {{
 *   paidOnline: number;
 *   subtotal: number;
 *   tapToPayAmount: number;
 *   inPersonPayment: { method: string; amount: number } | null;
 *   isMembershipVisit?: boolean;
 * }} p
 * @returns {{ title: string; detail: string }}
 */
export function getCompleteVisitPaymentSettledBanner(p) {
  const sessionCollected = p.tapToPayAmount > 0 || Boolean(p.inPersonPayment);
  const paidOnline = Math.max(0, p.paidOnline);

  if (p.isMembershipVisit && !sessionCollected && paidOnline <= 0) {
    return {
      title: i18n.t('bookings.complete.paidInFull'),
      detail: i18n.t('bookings.complete.noPaymentDue'),
    };
  }

  if (sessionCollected && paidOnline > 0) {
    return {
      title: i18n.t('bookings.complete.paidInFull'),
      detail: i18n.t('bookings.complete.balanceCollected'),
    };
  }

  if (sessionCollected) {
    return {
      title: i18n.t('bookings.complete.paidInFull'),
      detail: i18n.t('bookings.complete.paymentCollected'),
    };
  }

  if (paidOnline > 0) {
    return {
      title: i18n.t('bookings.complete.paidInFull'),
      detail: i18n.t('bookings.complete.paidOnlineBefore'),
    };
  }

  return {
    title: i18n.t('bookings.complete.paidInFull'),
    detail: i18n.t('bookings.complete.noPaymentDue'),
  };
}
