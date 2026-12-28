import { Alert } from 'react-native';
import { i18n } from '../../../i18n';

/**
 * Heads-up only. Continue still saves.
 *
 * @param {string | null | undefined} message
 * @returns {Promise<boolean>}
 */
export function confirmOwnerOverlapHeadsUp(message) {
  const copy = String(message ?? '').trim();
  if (!copy) {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    Alert.alert(copy, undefined, [
      { text: i18n.t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
      { text: i18n.t('common.continue'), onPress: () => resolve(true) },
    ]);
  });
}
