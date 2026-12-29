import { APP_LANGUAGE_ES } from './constants';

/**
 * Stripe Terminal SDK locale. Spanish uses Latin America so copy matches Mexico,
 * not Spain. Unsupported values fall back to English inside the SDK.
 *
 * @param {string | null | undefined} language
 * @returns {'en-US' | 'es-419'}
 */
export function stripeTerminalLocale(language) {
  return language === APP_LANGUAGE_ES ? 'es-419' : 'en-US';
}
