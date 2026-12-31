import { i18n } from '../../../../i18n';

/**
 * Calendar-day distance from visit to now (midnight boundary), not a 24h rolling window.
 * @returns {number | null} null if either input is invalid
 */
function calendarDiffDays(visitInput, nowInput) {
  const visit = visitInput instanceof Date ? visitInput : new Date(visitInput);
  const now = nowInput instanceof Date ? nowInput : new Date(nowInput);
  if (Number.isNaN(visit.getTime()) || Number.isNaN(now.getTime())) {
    return null;
  }
  const utcDay = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((utcDay(now) - utcDay(visit)) / 86400000);
}

/**
 * Human-readable distance from a calendar day to "now" (e.g. "142 days ago").
 * Uses local calendar dates (midnight boundary), not 24h rolling windows.
 *
 * @param {Date | string | number} visitInput
 * @param {Date | number} [nowInput=Date.now()] for tests
 * @returns {string} empty string if `visitInput` is invalid
 */
export function formatDaysSinceLastVisit(visitInput, nowInput = Date.now()) {
  const diffDays = calendarDiffDays(visitInput, nowInput);
  if (diffDays == null) {
    return '';
  }

  if (diffDays === 0) {
    return i18n.t('common.today');
  }
  if (diffDays === 1) {
    return i18n.t('common.yesterday');
  }
  if (diffDays > 1) {
    return i18n.t('customers.daysAgo', { count: diffDays });
  }
  if (diffDays === -1) {
    return i18n.t('common.tomorrow');
  }
  return i18n.t('customers.inDays', { count: Math.abs(diffDays) });
}

/**
 * Shorter copy for inline use next to a label (e.g. "142 days" instead of "142 days ago").
 * @param {Date | string | number} visitInput
 * @param {Date | number} [nowInput=Date.now()]
 */
export function formatDaysSinceLastVisitInline(visitInput, nowInput = Date.now()) {
  const diffDays = calendarDiffDays(visitInput, nowInput);
  if (diffDays == null) {
    return '';
  }

  if (diffDays === 0) {
    return i18n.t('common.today');
  }
  if (diffDays === 1) {
    return i18n.t('common.yesterday');
  }
  if (diffDays > 1) {
    return i18n.t('customers.daysAgoInline', { count: diffDays });
  }
  if (diffDays === -1) {
    return i18n.t('common.tomorrow');
  }
  return i18n.t('customers.inDays', { count: Math.abs(diffDays) });
}

/**
 * Compact relative copy for UI chips/labels (e.g. "19d ago").
 * Uses calendar-day distance like `formatDaysSinceLastVisit`.
 *
 * @param {Date | string | number} visitInput
 * @param {Date | number} [nowInput=Date.now()]
 * @returns {string}
 */
export function formatDaysSinceLastVisitCompact(visitInput, nowInput = Date.now()) {
  const diffDays = calendarDiffDays(visitInput, nowInput);
  if (diffDays == null) {
    return '';
  }

  if (diffDays >= 0) {
    return i18n.t('customers.compactAgo', { count: diffDays });
  }
  return i18n.t('customers.compactIn', { count: Math.abs(diffDays) });
}
