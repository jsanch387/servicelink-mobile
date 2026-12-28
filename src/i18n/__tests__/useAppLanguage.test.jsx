import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook } from '@testing-library/react-native';
import { APP_LANGUAGE_EN, APP_LANGUAGE_ES, APP_LANGUAGE_STORAGE_KEY } from '../constants';
import { I18nProvider } from '../I18nProvider';
import { i18n } from '../i18n';
import { useAppLanguage } from '../useAppLanguage';

describe('useAppLanguage', () => {
  afterEach(async () => {
    await AsyncStorage.clear();
    await i18n.changeLanguage(APP_LANGUAGE_EN);
  });

  it('reports English while the in-app switch is off', () => {
    const { result } = renderHook(() => useAppLanguage(), { wrapper: I18nProvider });
    expect(result.current.language).toBe(APP_LANGUAGE_EN);
  });

  it('does not change language while the switch is off', async () => {
    const { result } = renderHook(() => useAppLanguage(), { wrapper: I18nProvider });
    await act(async () => {
      await result.current.setLanguage(APP_LANGUAGE_ES);
    });
    expect(result.current.language).toBe(APP_LANGUAGE_EN);
    expect(i18n.language).toBe(APP_LANGUAGE_EN);
    await expect(AsyncStorage.getItem(APP_LANGUAGE_STORAGE_KEY)).resolves.toBeNull();
  });
});
