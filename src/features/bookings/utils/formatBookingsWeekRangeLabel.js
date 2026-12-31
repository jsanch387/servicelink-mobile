import { APP_LANGUAGE_ES } from '../../../i18n/constants';
import { appDateLocale } from '../../../i18n/appDateLocale';
import { capitalizeLocaleLabel } from '../../../i18n/capitalizeLocaleLabel';

/**
 * @param {Date} date
 * @param {string} language
 * @param {{ includeMonth?: boolean, includeYear?: boolean }} [options]
 */
function formatWeekRangePart(date, language, options = {}) {
  const locale = appDateLocale(language);
  const includeMonth = options.includeMonth !== false;
  const month = includeMonth
    ? capitalizeLocaleLabel(date.toLocaleDateString(locale, { month: 'short' }), locale)
    : '';
  const day = String(date.getDate());
  const year = options.includeYear ? String(date.getFullYear()) : '';

  if (language === APP_LANGUAGE_ES) {
    return [day, month, year].filter(Boolean).join(' ');
  }
  if (!includeMonth) {
    return year ? `${day}, ${year}` : day;
  }
  return year ? `${month} ${day}, ${year}` : `${month} ${day}`;
}

/**
 * Week nav title, e.g. `Dec 27 – 31, 2026` or `27 Dic – 31, 2026`.
 *
 * @param {Date[]} days seven Sunday-first dates
 * @param {string} language
 * @returns {string}
 */
export function formatBookingsWeekRangeLabel(days, language) {
  const first = days[0];
  const last = days[6];
  const sameMonth = first.getMonth() === last.getMonth();
  const sameYear = first.getFullYear() === last.getFullYear();
  const startPart = formatWeekRangePart(first, language);
  const endPart = formatWeekRangePart(last, language, {
    includeMonth: !sameMonth,
    includeYear: !sameYear,
  });

  if (sameMonth && sameYear) {
    return `${startPart} – ${last.getDate()}, ${last.getFullYear()}`;
  }
  return `${startPart} – ${endPart}`;
}

/**
 * Sunday-first weekday letters for the week strip.
 *
 * @param {string} language
 * @returns {string[]}
 */
export function bookingsWeekdayLetters(language) {
  const fmt = new Intl.DateTimeFormat(appDateLocale(language), { weekday: 'narrow' });
  return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2026, 0, 4 + i)));
}
