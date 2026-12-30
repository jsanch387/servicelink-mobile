import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { PUSH_PERMISSION_REQUEST } from '../constants/pushAlertSetup';
import { loadExpoNotifications } from '../utils/loadExpoNotifications';
import { i18n } from '../../../i18n';

/**
 * Tracks device-level push permission and refreshes when the screen is focused or the app returns active.
 * @returns {{
 *   status: import('expo-notifications').PermissionStatus | 'unavailable' | null;
 *   loadError: string | null;
 *   isLoading: boolean;
 *   refresh: () => Promise<void>;
 *   requestPermission: () => Promise<import('expo-notifications').PermissionStatus>;
 * }}
 */
export function usePushNotificationPermission() {
  const [status, setStatus] = useState(
    /** @type {import('expo-notifications').PermissionStatus | 'unavailable' | null} */ (null),
  );
  const [loadError, setLoadError] = useState(/** @type {string | null} */ (null));

  const refresh = useCallback(async () => {
    if (Platform.OS === 'web') {
      setStatus('unavailable');
      setLoadError(null);
      return;
    }
    const Notifications = loadExpoNotifications();
    if (!Notifications) {
      setStatus('unavailable');
      setLoadError(null);
      return;
    }
    try {
      setLoadError(null);
      const { status: next } = await Notifications.getPermissionsAsync();
      setStatus(next);
    } catch {
      setLoadError(i18n.t('errors.couldNotReadNotificationPermission'));
      setStatus(null);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    if (Platform.OS === 'web') {
      return /** @type {const} */ ('denied');
    }
    const Notifications = loadExpoNotifications();
    if (!Notifications) {
      return /** @type {const} */ ('denied');
    }
    try {
      setLoadError(null);
      const { status: next } = await Notifications.requestPermissionsAsync(PUSH_PERMISSION_REQUEST);
      setStatus(next);
      return next;
    } catch {
      setLoadError(i18n.t('errors.couldNotRequestNotificationPermission'));
      return /** @type {const} */ ('denied');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active') {
        void refresh();
      }
    });
    return () => sub.remove();
  }, [refresh]);

  return {
    status,
    loadError,
    isLoading: status === null && loadError === null,
    refresh,
    requestPermission,
  };
}
