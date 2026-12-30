import { APP_LANGUAGE_ES } from '../../../i18n/constants';
import { appDateLocale } from '../../../i18n/appDateLocale';
import { capitalizeLocaleLabel } from '../../../i18n/capitalizeLocaleLabel';

/**
 * Compact day label for the bookings calendar: `Dec 29` or `29 Dic`.
 * Year is added only when the date is not in the current year.
 *
 * @param {Date} date
 * @param {string} language
 * @param {{ includeYear?: boolean, now?: Date }} [options]
 * @returns {string}
 */
export function formatBookingsCalendarDayLabel(date, language, options = {}) {
  const locale = appDateLocale(language);
  const now = options.now ?? new Date();
  const includeYear = Boolean(options.includeYear) && date.getFullYear() !== now.getFullYear();
  const month = capitalizeLocaleLabel(date.toLocaleDateString(locale, { month: 'short' }), locale);
  const day = String(date.getDate());
  const year = includeYear ? String(date.getFullYear()) : '';

  if (language === APP_LANGUAGE_ES) {
    return [day, month, year].filter(Boolean).join(' ');
  }
  return year ? `${month} ${day}, ${year}` : `${month} ${day}`;
}
