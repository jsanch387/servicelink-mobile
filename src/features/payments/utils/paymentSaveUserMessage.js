import { i18n } from '../../../i18n';

/**
 * Normalize React Query `saveError` strings, `Error` objects, or unknown throws.
 * @param {unknown} source
 * @returns {string}
 */
export function normalizePaymentSaveErrorMessage(source) {
  if (source == null) return '';
  if (typeof source === 'string') return source.trim();
  if (typeof source === 'object' && 'message' in source && typeof source.message === 'string') {
    return String(source.message).trim();
  }
  return String(source).trim();
}

/**
 * Short, user-facing copy for payment settings save failures (alerts + inline errors).
 *
 * @param {unknown} source
 * @returns {string}
 */
export function getPaymentSaveUserMessage(source) {
  const raw = normalizePaymentSaveErrorMessage(source);
  const m = raw.toLowerCase();

  if (
    m.includes('no payment settings row') ||
    m.includes('turn on servicelink checkout') ||
    m.includes('payment settings row')
  ) {
    return i18n.t('payments.turnOnCheckoutFirst');
  }

  if (m.includes('missing business')) {
    return i18n.t('payments.goBackOpenPayments');
  }

  if (
    /network|failed to fetch|internet|offline|timeout|timed out|econnaborted|enotfound|fetch/i.test(
      m,
    )
  ) {
    return i18n.t('payments.cantReachServer');
  }

  if (
    /rls|permission denied|not authorized|unauthorized|forbidden|row-level security|pgrst301|42501/i.test(
      m,
    )
  ) {
    return i18n.t('payments.couldntUpdateSettings');
  }

  return i18n.t('payments.couldntSaveSettings');
}
