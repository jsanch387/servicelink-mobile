import { Alert, Linking } from 'react-native';
import { i18n } from '../../../i18n';
import { getWebAccountAdminUrl } from '../../../lib/webAppOrigin';

export const WEB_ACCOUNT_FEATURE_ALERT_CONFIRM = i18n.t('home.signInOnTheWeb');

/**
 * Native alert when a feature needs account changes on web (App Store–safe; no in-app upgrade).
 *
 * @param {{ title: string; message: string; confirmText?: string }} params
 */
export function showWebAccountFeatureAlert({ title, message, confirmText }) {
  Alert.alert(title, message, [
    { text: i18n.t('common.notNow'), style: 'cancel' },
    {
      text: confirmText || i18n.t('home.signInOnTheWeb'),
      onPress: () => {
        void Linking.openURL(getWebAccountAdminUrl());
      },
    },
  ]);
}
