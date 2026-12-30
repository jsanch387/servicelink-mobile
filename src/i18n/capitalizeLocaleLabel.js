/**
 * Intl Spanish month names are lowercase. Titles capitalize the first letter.
 *
 * @param {string} label
 * @param {string} [locale]
 * @returns {string}
 */
export function capitalizeLocaleLabel(label, locale) {
  const text = String(label ?? '');
  if (!text) {
    return text;
  }
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
}
