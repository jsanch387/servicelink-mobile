import { appDateLocale, i18n } from '../../../i18n';

/**
 * @param {string | null | undefined} isoString
 */
export function formatReviewDateLabel(isoString) {
  if (typeof isoString !== 'string' || !isoString.trim()) return '';

  const ms = Date.parse(isoString);
  if (Number.isNaN(ms)) return '';

  return new Date(ms).toLocaleDateString(appDateLocale(i18n.language), {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
