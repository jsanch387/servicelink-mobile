import { parseClock12hToMinutes } from '../../../../i18n';

/**
 * Parse a 12h wall time like "2:00 PM" into minutes since midnight.
 * @param {string | null | undefined} time12h
 * @returns {number | null}
 */
export function parseTime12hToMinutes(time12h) {
  return parseClock12hToMinutes(time12h);
}

/**
 * @param {number} totalMinutes
 * @returns {string} e.g. "2:00 PM"
 */
export function formatMinutesToTime12h(totalMinutes) {
  const normalized = ((Math.round(totalMinutes) % (24 * 60)) + 24 * 60) % (24 * 60);
  let h = Math.floor(normalized / 60);
  const min = normalized % 60;
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${String(min).padStart(2, '0')} ${ap}`;
}

/**
 * Advance a 12h start time by duration minutes (for sequential multi-job bookings).
 * @param {string | null | undefined} time12h
 * @param {number} addMinutes
 * @returns {string | null}
 */
export function addMinutesToTime12h(time12h, addMinutes) {
  const start = parseTime12hToMinutes(time12h);
  if (start == null) return null;
  const delta = Math.max(0, Math.round(Number(addMinutes) || 0));
  return formatMinutesToTime12h(start + delta);
}
