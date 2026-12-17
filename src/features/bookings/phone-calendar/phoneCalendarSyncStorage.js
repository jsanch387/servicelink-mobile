import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY_PREFIX = 'servicelink.phoneCalendar.synced.v1:';

/**
 * @param {string | null | undefined} userId
 * @returns {string}
 */
function storageKey(userId) {
  const id = typeof userId === 'string' ? userId.trim() : '';
  return id ? `${KEY_PREFIX}${id}` : '';
}

/**
 * @param {string | null | undefined} userId
 * @returns {Promise<{ enabled: true, events: Record<string, { eventId: string, fingerprint: string }> } | null>}
 */
export async function readPhoneCalendarSyncRecord(userId) {
  const key = storageKey(userId);
  if (!key) {
    return null;
  }
  try {
    const value = await AsyncStorage.getItem(key);
    if (value === '1') {
      return { enabled: true, events: {} };
    }
    if (!value) {
      return null;
    }
    const parsed = JSON.parse(value);
    if (!parsed?.enabled) {
      return null;
    }
    const events =
      parsed.events && typeof parsed.events === 'object' && !Array.isArray(parsed.events)
        ? parsed.events
        : {};
    return { enabled: true, events };
  } catch {
    return null;
  }
}

/**
 * @param {string | null | undefined} userId
 */
export async function readPhoneCalendarSynced(userId) {
  const record = await readPhoneCalendarSyncRecord(userId);
  return Boolean(record?.enabled);
}

/**
 * @param {string | null | undefined} userId
 * @param {Record<string, { eventId: string, fingerprint: string }>} [events]
 */
export async function markPhoneCalendarSynced(userId, events = {}) {
  const key = storageKey(userId);
  if (!key) {
    return;
  }
  await AsyncStorage.setItem(key, JSON.stringify({ enabled: true, events }));
}
