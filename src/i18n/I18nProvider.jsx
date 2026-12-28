import { useEffect } from 'react';
import { I18nextProvider } from 'react-i18next';
import { APP_LANGUAGE_SWITCH_ENABLED } from './constants';
import { i18n } from './i18n';
import { loadStoredAppLanguage } from './languageStorage';
import { resolveAppLanguage } from './resolveAppLanguage';

/**
 * Hydrates the persisted language when switching is enabled.
 * Until then the catalog stays on English so unfinished Spanish never leaks.
 */
export function I18nProvider({ children }) {
  useEffect(() => {
    if (!APP_LANGUAGE_SWITCH_ENABLED) {
      if (i18n.language !== 'en') {
        void i18n.changeLanguage('en');
      }
      return;
    }

    let cancelled = false;
    void loadStoredAppLanguage().then((storedLanguage) => {
      if (cancelled) return;
      const next = resolveAppLanguage({ storedLanguage, switchEnabled: true });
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
