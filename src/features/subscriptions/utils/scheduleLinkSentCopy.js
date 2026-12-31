import { i18n } from '../../../i18n';

/**
 * Owner toast after sending a membership schedule link.
 *
 * @param {{ emailed?: boolean; smsed?: boolean }} result
 * @returns {string}
 */
export function getScheduleLinkSentToastMessage({ emailed = false, smsed = false }) {
  if (emailed && smsed) return i18n.t('subscriptions.scheduleLinkEmailAndText');
  if (smsed) return i18n.t('subscriptions.scheduleLinkText');
  if (emailed) return i18n.t('subscriptions.scheduleLinkEmail');
  return i18n.t('subscriptions.scheduleLinkSent');
}
