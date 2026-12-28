import { getLocales } from 'expo-localization';
import {
  APP_DEFAULT_LANGUAGE,
  APP_LANGUAGE_EN,
  APP_LANGUAGE_ES,
  APP_LANGUAGE_SWITCH_ENABLED,
} from './constants';

/**
 * @param {unknown} value
 * @returns {value is 'en' | 'es'}
 */
export function isAppLanguage(value) {
  return value === APP_LANGUAGE_EN || value === APP_LANGUAGE_ES;
}

/**
 * @param {Array<{ languageCode?: string | null }> | null | undefined} locales
 * @returns {'en' | 'es'}
 */
export function languageFromDeviceLocales(locales) {
  const code = String(locales?.[0]?.languageCode ?? '')
    .trim()
    .toLowerCase();
  if (code === APP_LANGUAGE_ES) {
    return APP_LANGUAGE_ES;
  }
  return APP_LANGUAGE_EN;
}

/**
 * @param {{
 *   storedLanguage?: string | null,
 *   deviceLocales?: Array<{ languageCode?: string | null }> | null,
 *   switchEnabled?: boolean,
 * }} [options]
 * @returns {'en' | 'es'}
 */
export function resolveAppLanguage(options = {}) {
  const switchEnabled = options.switchEnabled ?? APP_LANGUAGE_SWITCH_ENABLED;
  if (!switchEnabled) {
    return APP_DEFAULT_LANGUAGE;
  }
  if (isAppLanguage(options.storedLanguage)) {
    return options.storedLanguage;
  }
  return languageFromDeviceLocales(options.deviceLocales ?? getLocales());
}
