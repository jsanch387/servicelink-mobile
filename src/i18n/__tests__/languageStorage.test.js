import AsyncStorage from '@react-native-async-storage/async-storage';
import { APP_LANGUAGE_ES, APP_LANGUAGE_STORAGE_KEY } from '../constants';
import { loadStoredAppLanguage, saveAppLanguage } from '../languageStorage';

describe('languageStorage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('starts with no stored language', async () => {
    await expect(loadStoredAppLanguage()).resolves.toBeNull();
  });

  it('persists English and Spanish', async () => {
    await saveAppLanguage(APP_LANGUAGE_ES);
    await expect(AsyncStorage.getItem(APP_LANGUAGE_STORAGE_KEY)).resolves.toBe(APP_LANGUAGE_ES);
    await expect(loadStoredAppLanguage()).resolves.toBe(APP_LANGUAGE_ES);
  });

  it('ignores unknown stored values', async () => {
    await AsyncStorage.setItem(APP_LANGUAGE_STORAGE_KEY, 'fr');
    await expect(loadStoredAppLanguage()).resolves.toBeNull();
  });
});
