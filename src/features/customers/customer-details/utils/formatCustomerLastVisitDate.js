import { appDateLocale, i18n } from '../../../../i18n';

/**
 * Compact last-visit label for narrow stat columns (e.g. "Sep 24, 2026" instead of "September 24, 2026").
 * Uses the app language with a short month to avoid overflow in "At a glance".
 *
 * @param {Date | string | number | null | undefined} input
 * @returns {string}
 */
export function formatCustomerLastVisitDate(input) {
  if (input == null) {
    return '—';
  }
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) {
    return '—';
  }
  return d.toLocaleDateString(appDateLocale(i18n.language), {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
