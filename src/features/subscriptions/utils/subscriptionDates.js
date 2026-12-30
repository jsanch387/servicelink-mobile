/**
 * Shared date/time display helpers for memberships UI.
 */

import { appDateLocale, formatClock12h, i18n } from '../../../i18n';

/**
 * @param {string | null | undefined} ymd
 */
export function formatDisplayDate(ymd) {
  const raw = String(ymd ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}/.test(raw)) return '—';
  const [y, m, d] = raw
    .slice(0, 10)
    .split('-')
    .map((n) => Number(n));
  const date = new Date(y, m - 1, d);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(appDateLocale(i18n.language), {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * @param {string | null | undefined} hhmm
 */
export function formatDisplayTime(hhmm) {
  const raw = String(hhmm ?? '').trim();
  const match = /^(\d{1,2}):(\d{2})/.exec(raw);
  if (!match) return raw || '—';
  return formatClock12h(Number(match[1]), match[2]);
}
