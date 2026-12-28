import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { APP_DEFAULT_LANGUAGE, APP_LANGUAGE_SWITCH_ENABLED } from './constants';
import { saveAppLanguage } from './languageStorage';
import { isAppLanguage } from './resolveAppLanguage';

/**
 * Current app language and a setter used by the Account picker (Phase 2).
 * Setter is a no-op while {@link APP_LANGUAGE_SWITCH_ENABLED} is false.
 */
export function useAppLanguage() {
  const { i18n } = useTranslation();

  const setLanguage = useCallback(
    async (language) => {
      if (!APP_LANGUAGE_SWITCH_ENABLED || !isAppLanguage(language)) {
        return;
      }
      await saveAppLanguage(language);
      if (language !== i18n.language) {
        await i18n.changeLanguage(language);
      }
    },
    [i18n],
  );

  const language = isAppLanguage(i18n.language) ? i18n.language : APP_DEFAULT_LANGUAGE;

  return { language, setLanguage };
}
