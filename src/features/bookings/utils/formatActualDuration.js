import { i18n } from '../../../i18n';

/**
 * Whole seconds the visit actually ran. Null when the server has not sealed a duration.
 * Never derived from `duration_minutes` or the device clock.
 *
 * @param {unknown} value
 * @returns {number | null}
 */
export function readActualDurationSeconds(value) {
  if (value == null || value === '') {
    return null;
  }
  const seconds = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(seconds)) {
    return null;
  }
  const whole = Math.floor(seconds);
  if (whole < 0) {
    return null;
  }
  return whole;
}

/**
 * Compact words for a sealed visit. `555` → `9 min 15 sec`, `11109` → `3 hrs 5 min 9 sec`.
 *
 * @param {unknown} seconds
 * @returns {string | null}
 */
export function formatActualDurationCompact(seconds) {
  const whole = readActualDurationSeconds(seconds);
  if (whole == null) {
    return null;
  }
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const remainder = whole % 60;
  const parts = [];
  if (hours > 0) {
    parts.push(i18n.t('common.durationHr', { count: hours }));
  }
  if (minutes > 0) {
    parts.push(i18n.t('common.durationMin', { count: minutes }));
  }
  if (remainder > 0 || parts.length === 0) {
    parts.push(i18n.t('common.durationSec', { count: remainder }));
  }
  return parts.join(' ');
}

/**
 * `11109` → `3:05:09`. Under an hour stays `m:ss`.
 *
 * @param {unknown} seconds
 * @returns {string | null}
 */
export function formatActualDuration(seconds) {
  const whole = readActualDurationSeconds(seconds);
  if (whole == null) {
    return null;
  }
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const remainder = whole % 60;
  const pad = (part) => String(part).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(remainder)}`;
  }
  return `${minutes}:${pad(remainder)}`;
}

/**
 * @param {unknown} seconds
 * @returns {string | null}
 */
export function formatActualDurationSpoken(seconds) {
  const whole = readActualDurationSeconds(seconds);
  if (whole == null) {
    return null;
  }
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const remainder = whole % 60;
  const parts = [];
  if (hours > 0) {
    parts.push(i18n.t('common.hour', { count: hours }));
  }
  if (minutes > 0 || hours > 0) {
    parts.push(i18n.t('common.minute', { count: minutes }));
  }
  parts.push(i18n.t('common.second', { count: remainder }));
  return parts.join(' ');
}

/**
 * @param {{ actual_duration_seconds?: unknown } | null | undefined} row
 * @returns {string | null}
 */
export function actualDurationLabel(row) {
  return formatActualDuration(row?.actual_duration_seconds);
}
