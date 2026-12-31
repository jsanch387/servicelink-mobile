import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { APP_DEFAULT_LANGUAGE } from './constants';
import en from './locales/en.json';
import es from './locales/es.json';

// i18next's default export is the singleton; `.use` is the documented API.
// eslint-disable-next-line import/no-named-as-default-member
void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    es: { translation: es },
  },
  lng: APP_DEFAULT_LANGUAGE,
  fallbackLng: APP_DEFAULT_LANGUAGE,
  interpolation: { escapeValue: false },
  returnNull: false,
  compatibilityJSON: 'v4',
});

export { i18n };
