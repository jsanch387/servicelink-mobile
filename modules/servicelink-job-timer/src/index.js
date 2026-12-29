import { requireNativeModule } from 'expo-modules-core';
import { Platform } from 'react-native';

const NATIVE_MODULE_NAME = 'ServicelinkJobTimer';

/**
 * @typedef {object} JobTimerNativeModule
 * @property {() => boolean} isAvailable
 * @property {(customerName: string, serviceName: string, startedAtMs: number) => Promise<boolean>} start
 * @property {() => Promise<boolean>} stop
 */

/** @type {JobTimerNativeModule | null | undefined} */
let nativeModule;

function getNativeModule() {
  if (Platform.OS === 'web') {
    return null;
  }
  if (nativeModule !== undefined) {
    return nativeModule;
  }
  try {
    nativeModule = requireNativeModule(NATIVE_MODULE_NAME);
  } catch {
    nativeModule = null;
  }
  return nativeModule;
}

/** True when this binary was built with the job timer native module. */
export function isJobTimerNativeLinked() {
  return getNativeModule() != null;
}

async function ensureAndroidNotificationPermission() {
  if (Platform.OS !== 'android') {
    return true;
  }
  try {
    const Notifications = require('expo-notifications');
    const existing = await Notifications.getPermissionsAsync();
    if (existing?.granted || existing?.status === 'granted') {
      return true;
    }
    const next = await Notifications.requestPermissionsAsync();
    return Boolean(next?.granted || next?.status === 'granted');
  } catch {
    return false;
  }
}

/**
 * @param {{ customerName: string, serviceName: string, startedAtMs: number }} session
 * @returns {Promise<boolean>}
 */
export async function startJobTimerNative(session) {
  const native = getNativeModule();
  if (!native) {
    return false;
  }
  if (Platform.OS === 'android') {
    const allowed = await ensureAndroidNotificationPermission();
    if (!allowed) {
      return false;
    }
  }
  try {
    return Boolean(
      await native.start(
        String(session.customerName || 'Customer'),
        String(session.serviceName || 'Service'),
        Number(session.startedAtMs),
        String(session.statusLabel || 'On the job'),
      ),
    );
  } catch {
    return false;
  }
}

export async function stopJobTimerNative() {
  const native = getNativeModule();
  if (!native) {
    return false;
  }
  try {
    return Boolean(await native.stop());
  } catch {
    return false;
  }
}
