import AsyncStorage from '@react-native-async-storage/async-storage';
import { APP_LANGUAGE_STORAGE_KEY } from './constants';
import { isAppLanguage } from './resolveAppLanguage';

/** @returns {Promise<'en' | 'es' | null>} */
export async function loadStoredAppLanguage() {
  try {
    const value = await AsyncStorage.getItem(APP_LANGUAGE_STORAGE_KEY);
    return isAppLanguage(value) ? value : null;
  } catch {
    return null;
  }
}

/** @param {'en' | 'es'} language */
export async function saveAppLanguage(language) {
  if (!isAppLanguage(language)) {
    return;
  }
  try {
    await AsyncStorage.setItem(APP_LANGUAGE_STORAGE_KEY, language);
  } catch {
    /* ignore */
  }
}
