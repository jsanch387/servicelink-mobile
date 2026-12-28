import { i18n } from '../../../i18n';

/** Home heads-up when a billed Pro owner's payment fails. App Store–safe: no purchase CTA. */

export function getOwnerPaymentFailedNoticeCopy() {
  return {
    title: i18n.t('ownerSubscription.paymentFailedTitle'),
    body: i18n.t('ownerSubscription.paymentFailedBody'),
    dismissLabel: i18n.t('ownerSubscription.dismissNotice'),
  };
}

export const OWNER_PAYMENT_FAILED_NOTICE_TITLE = i18n.t('ownerSubscription.paymentFailedTitle');
export const OWNER_PAYMENT_FAILED_NOTICE_BODY = i18n.t('ownerSubscription.paymentFailedBody');
export const OWNER_PAYMENT_FAILED_NOTICE_DISMISS_LABEL = i18n.t(
  'ownerSubscription.dismissNotice',
);
