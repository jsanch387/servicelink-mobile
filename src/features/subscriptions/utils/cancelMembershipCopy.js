import { i18n } from '../../../i18n';

/**
 * Owner toast after canceling a customer membership.
 *
 * @param {{
 *   alreadyCanceled?: boolean;
 *   action?: 'cancel_at_period_end' | 'cancel_now';
 * }} args
 */
export function getCancelMembershipToastMessage({ alreadyCanceled = false, action } = {}) {
  if (alreadyCanceled) return i18n.t('subscriptions.alreadyCanceledToast');
  if (action === 'cancel_now') return i18n.t('subscriptions.canceledNowToast');
  return i18n.t('subscriptions.cancelsAtPeriodEndToast');
}
