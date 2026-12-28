export const APP_LANGUAGE_EN = 'en';
export const APP_LANGUAGE_ES = 'es';

/** Languages the owner app will support. */
export const APP_LANGUAGES = [APP_LANGUAGE_EN, APP_LANGUAGE_ES];

export const APP_DEFAULT_LANGUAGE = APP_LANGUAGE_EN;

/**
 * In-app language picker + device-locale switching.
 * Stay off until Phase 2 (auth, Home, Bookings, Customers) is translated so
 * Spanish never mixes with leftover English screens.
 */
export const APP_LANGUAGE_SWITCH_ENABLED = false;

export const APP_LANGUAGE_STORAGE_KEY = 'servicelink.appLanguage';
