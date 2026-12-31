import { Alert, PermissionsAndroid, Platform } from 'react-native';
import { i18n } from '../../../i18n';

/**
 * Tap to Pay on Android requires fine location permission for Terminal reader discovery.
 *
 * @returns {Promise<boolean>}
 */
export async function requestTapToPayAndroidPermissions() {
  if (Platform.OS !== 'android') {
    return true;
  }

  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: i18n.t('errors.locationPermission'),
        message: i18n.t('errors.locationNeededTapToPay'),
        buttonPositive: i18n.t('errors.allow'),
      },
    );
    if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
      Alert.alert(i18n.t('errors.locationRequired'), i18n.t('errors.locationRequiredTapToPay'));
      return false;
    }
    return true;
  } catch {
    Alert.alert(i18n.t('errors.locationRequired'), i18n.t('errors.locationRequiredTapToPay'));
    return false;
  }
}
