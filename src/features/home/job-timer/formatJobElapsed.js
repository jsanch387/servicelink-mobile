import { i18n } from '../../../i18n';

/**
 * @param {number} totalSeconds
 * @returns {string}
 */
export function formatJobElapsedClock(totalSeconds) {
  const total = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (value) => String(value).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${minutes}:${pad(seconds)}`;
}

/**
 * @param {number} totalSeconds
 * @returns {string}
 */
export function formatJobElapsedSpoken(totalSeconds) {
  const total = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const parts = [];
  if (hours > 0) {
    parts.push(i18n.t('common.hour', { count: hours }));
  }
  if (minutes > 0 || hours > 0) {
    parts.push(i18n.t('common.minute', { count: minutes }));
  }
  parts.push(i18n.t('common.second', { count: seconds }));
  return parts.join(' ');
}

/**
 * @param {number} startedAtMs
 * @param {number | null | undefined} endedAtMs
 * @param {number} nowMs
 * @returns {number}
 */
export function jobElapsedSeconds(startedAtMs, endedAtMs, nowMs) {
  const start = Number(startedAtMs);
  const end = endedAtMs == null ? Number(nowMs) : Number(endedAtMs);
  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return 0;
  }
  return Math.max(0, Math.floor((end - start) / 1000));
}
