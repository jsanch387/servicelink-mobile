import { useEffect } from 'react';
import { I18nextProvider } from 'react-i18next';
import { APP_DEFAULT_LANGUAGE, APP_LANGUAGE_SWITCH_ENABLED } from './constants';
import { i18n } from './i18n';
import { loadStoredAppLanguage } from './languageStorage';
import { isAppLanguage, resolveAppLanguage } from './resolveAppLanguage';

/**
 * Hydrates the persisted language when switching is enabled.
 * A language chosen before storage load finishes is not overwritten.
 */
export function I18nProvider({ children }) {
  useEffect(() => {
    if (!APP_LANGUAGE_SWITCH_ENABLED) {
      if (i18n.language !== APP_DEFAULT_LANGUAGE) {
        void i18n.changeLanguage(APP_DEFAULT_LANGUAGE);
      }
      return;
    }

    let cancelled = false;
    void loadStoredAppLanguage().then((storedLanguage) => {
      if (cancelled) return;
      if (isAppLanguage(storedLanguage)) {
        if (storedLanguage !== i18n.language) {
          void i18n.changeLanguage(storedLanguage);
        }
        return;
      }
      if (i18n.language !== APP_DEFAULT_LANGUAGE) {
        return;
      }
      const next = resolveAppLanguage({ storedLanguage: null, switchEnabled: true });
      if (next !== i18n.language) {
        void i18n.changeLanguage(next);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
