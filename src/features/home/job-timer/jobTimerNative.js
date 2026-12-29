import { requireNativeModule } from 'expo-modules-core';
import { Platform } from 'react-native';
import { i18n } from '../../../i18n';

/**
 * @typedef {object} JobTimerNativeModule
 * @property {() => boolean} isAvailable
 * @property {(customerName: string, serviceName: string, startedAtMs: number, statusLabel?: string) => Promise<boolean>} start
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

  const candidates = ['ServicelinkJobTimer', 'ServicelinkTapToPayEducation'];
  for (const name of candidates) {
    try {
      const candidate = requireNativeModule(name);
      if (candidate && (candidate.start || candidate.startJobTimer)) {
        nativeModule = candidate;
        return nativeModule;
      }
    } catch {
      // Try the next module that is actually linked into this binary.
    }
  }

  nativeModule = null;
  return nativeModule;
}

/** True when this binary was built with the job timer native module. */
export function isJobTimerNativeLinked() {
  return getNativeModule() != null;
}

/** Start and stop must not overlap. A late start would turn the island back on after Done. */
let nativeQueue = Promise.resolve();

function enqueueNative(task) {
  const run = nativeQueue.then(task, task);
  nativeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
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
 * Starts the Dynamic Island Live Activity on iOS, or the ongoing notification on Android.
 *
 * @param {{ customerName: string, serviceName: string, startedAtMs: number, statusLabel?: string }} session
 * @returns {Promise<boolean>}
 */
export async function startJobTimerNative(session) {
  return enqueueNative(() => startJobTimerNativeNow(session));
}

async function startJobTimerNativeNow(session) {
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
    const start = native.startJobTimer ?? native.start;
    const started = Boolean(
      await start(
        String(session.customerName || i18n.t('common.customer')),
        String(session.serviceName || i18n.t('common.service')),
        Number(session.startedAtMs),
        String(session.statusLabel || i18n.t('home.onTheJob')),
      ),
    );
    if (!started && typeof __DEV__ !== 'undefined' && __DEV__) {
      const available = native.isJobTimerAvailable?.() ?? native.isAvailable?.() ?? false;
      console.warn(
        available
          ? '[JobTimer] Live Activity did not start.'
          : '[JobTimer] Live Activities are turned off for ServiceLink.',
      );
    }
    return started;
  } catch (error) {
    if (typeof __DEV__ !== 'undefined' && __DEV__) {
      console.warn('[JobTimer] Could not start the system timer.', error);
    }
    return false;
  }
}

export async function stopJobTimerNative() {
  return enqueueNative(() => stopJobTimerNativeNow());
}

async function stopJobTimerNativeNow() {
  const native = getNativeModule();
  if (!native) {
    return false;
  }
  try {
    return Boolean(await (native.stopJobTimer ?? native.stop)());
  } catch {
    return false;
  }
}
