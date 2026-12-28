import { appDateLocale, i18n } from '../../../i18n';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/**
 * Compact relative time for the link-views card (e.g. `59m`, `3hrs`, `2d`).
 *
 * @param {string | null | undefined} iso
 * @param {number} [nowMs]
 * @returns {string}
 */
export function formatLinkViewsLastVisit(iso, nowMs = Date.now()) {
  if (!iso) {
    return i18n.t('home.never');
  }
  const at = new Date(iso).getTime();
  if (Number.isNaN(at)) {
    return i18n.t('home.never');
  }
  const diff = Math.max(0, nowMs - at);
  if (diff < 2 * MINUTE_MS) {
    return i18n.t('home.justNow');
  }
  if (diff < HOUR_MS) {
    const n = Math.floor(diff / MINUTE_MS);
    return i18n.t('home.minutesAgo', { count: n });
  }
  if (diff < DAY_MS) {
    const n = Math.floor(diff / HOUR_MS);
    return n === 1 ? i18n.t('home.oneHourAgo') : i18n.t('home.hoursAgo', { count: n });
  }
  if (diff < 7 * DAY_MS) {
    const n = Math.floor(diff / DAY_MS);
    return i18n.t('home.daysAgoShort', { count: n });
  }
  return new Date(at).toLocaleDateString(appDateLocale(i18n.language), {
    month: 'short',
    day: 'numeric',
  });
}
