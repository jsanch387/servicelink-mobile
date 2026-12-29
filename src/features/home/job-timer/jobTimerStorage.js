import AsyncStorage from '@react-native-async-storage/async-storage';
import { i18n } from '../../../i18n';

export const JOB_TIMER_STORAGE_KEY = 'servicelink.jobTimer.session';

/**
 * @param {unknown} raw
 * @returns {{ bookingId: string, customerName: string, serviceName: string, startedAtMs: number, endedAtMs: number | null } | null}
 */
export function parseJobTimerSession(raw) {
  if (raw == null || raw === '') {
    return null;
  }
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }
    const bookingId = String(parsed.bookingId ?? '').trim();
    const startedAtMs = Number(parsed.startedAtMs);
    if (!bookingId || !Number.isFinite(startedAtMs)) {
      return null;
    }
    const endedAtMs = parsed.endedAtMs == null ? null : Number(parsed.endedAtMs);
    return {
      bookingId,
      customerName: String(parsed.customerName ?? '').trim() || i18n.t('common.customer'),
      serviceName: String(parsed.serviceName ?? '').trim() || i18n.t('common.service'),
      startedAtMs,
      endedAtMs: Number.isFinite(endedAtMs) ? endedAtMs : null,
    };
  } catch {
    return null;
  }
}

export async function readJobTimerSession() {
  try {
    const raw = await AsyncStorage.getItem(JOB_TIMER_STORAGE_KEY);
    return parseJobTimerSession(raw);
  } catch {
    return null;
  }
}

/** @param {{ bookingId: string, customerName: string, serviceName: string, startedAtMs: number, endedAtMs: number | null }} session */
export async function writeJobTimerSession(session) {
  try {
    await AsyncStorage.setItem(JOB_TIMER_STORAGE_KEY, JSON.stringify(session));
  } catch {
    /* The on-screen clock still runs if storage is unavailable. */
  }
}

/**
 * Server `job_started_at`. Null when the stamp is missing or not a time.
 *
 * @param {unknown} value
 * @returns {number | null}
 */
export function parseJobStartedAtMs(value) {
  if (value == null || value === '') {
    return null;
  }
  const ms = Date.parse(String(value));
  return Number.isFinite(ms) ? ms : null;
}

/**
 * Keeps an open session for this visit. Otherwise builds one from the server start stamp.
 *
 * @param {object} input
 * @param {string} input.bookingId
 * @param {{ bookingId: string, customerName: string, serviceName: string, startedAtMs: number, endedAtMs: number | null } | null} [input.stored]
 * @param {number | null} input.serverStartedAtMs
 * @param {string} input.customerName
 * @param {string} input.serviceName
 */
export function buildRunningJobTimerSession({
  bookingId,
  stored,
  serverStartedAtMs,
  customerName,
  serviceName,
}) {
  if (
    stored &&
    stored.bookingId === bookingId &&
    stored.endedAtMs == null &&
    Number.isFinite(stored.startedAtMs)
  ) {
    return stored;
  }
  if (!bookingId || !Number.isFinite(serverStartedAtMs)) {
    return null;
  }
  return {
    bookingId,
    customerName: customerName || i18n.t('common.customer'),
    serviceName: serviceName || i18n.t('common.service'),
    startedAtMs: serverStartedAtMs,
    endedAtMs: null,
  };
}

export async function clearJobTimerSession() {
  try {
    await AsyncStorage.removeItem(JOB_TIMER_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
