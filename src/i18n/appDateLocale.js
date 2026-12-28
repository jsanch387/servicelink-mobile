import { APP_LANGUAGE_ES } from './constants';

/** Intl locale for dates and numbers. Spanish uses Mexico. */
export function appDateLocale(language) {
  return language === APP_LANGUAGE_ES ? 'es-MX' : 'en-US';
}
