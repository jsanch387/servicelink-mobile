import { appDateLocale } from './appDateLocale';
import { capitalizeLocaleLabel } from './capitalizeLocaleLabel';
import { i18n } from './i18n';

/**
 * Short month name in the app language (`Jan` / `Ene`).
 *
 * @param {number} monthIndex 0–11
 * @param {string} [language]
 * @returns {string}
 */
export function appMonthShort(monthIndex, language = i18n.language) {
  const locale = appDateLocale(language);
  const label = new Intl.DateTimeFormat(locale, { month: 'short' }).format(
    new Date(2026, monthIndex, 1),
  );
  return capitalizeLocaleLabel(label.replace(/\.$/, ''), locale);
}

/**
 * `Aug 1` / `1 ago` using the app language.
 *
 * @param {Date} date
 * @param {string} [language]
 * @returns {string}
 */
export function appMonthDay(date, language = i18n.language) {
  const locale = appDateLocale(language);
  const label = date.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
  return capitalizeLocaleLabel(label, locale);
}
