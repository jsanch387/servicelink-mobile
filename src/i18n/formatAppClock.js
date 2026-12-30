import { i18n } from './i18n';

/** Matches `9:00 AM`, `9:00 a.m.`, and `9:00 p. m.` */
export const CLOCK_12H_RE = /^(\d{1,2}):(\d{2})\s*(AM|PM|A\.?\s*M\.?|P\.?\s*M\.?)$/i;

/**
 * @param {string | null | undefined} token
 * @returns {boolean}
 */
export function isPmPeriod(token) {
  const raw = String(token ?? '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
  return raw === 'PM' || raw === 'P.M.' || raw === 'P.M' || raw.startsWith('P');
}

/**
 * @param {boolean} isPm
 * @returns {string}
 */
export function appMeridiem(isPm) {
  return i18n.t(isPm ? 'common.pm' : 'common.am');
}

/**
 * @param {string | null | undefined} time12h
 * @returns {{ hour: number; minute: string; isPm: boolean } | null}
 */
export function parseClock12h(time12h) {
  const raw = String(time12h ?? '').trim();
  const match = raw.match(CLOCK_12H_RE);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = match[2];
  if (!Number.isFinite(hour) || hour < 1 || hour > 12) return null;
  return { hour, minute, isPm: isPmPeriod(match[3]) };
}

/**
 * Convert a 12-hour clock to minutes since midnight.
 *
 * @param {string | null | undefined} time12h
 * @returns {number | null}
 */
export function parseClock12hToMinutes(time12h) {
  const parsed = parseClock12h(time12h);
  if (!parsed) return null;
  const min = Number(parsed.minute);
  if (!Number.isFinite(min) || min < 0 || min > 59) return null;
  let hour = parsed.hour;
  if (!parsed.isPm && hour === 12) hour = 0;
  if (parsed.isPm && hour !== 12) hour += 12;
  return hour * 60 + min;
}

/**
 * Convert a 12-hour clock to 24-hour `HH:mm`.
 *
 * @param {string | null | undefined} time12h
 * @param {string} [fallback]
 * @returns {string}
 */
export function clock12hTo24Hour(time12h, fallback = '09:00') {
  const minutes = parseClock12hToMinutes(time12h);
  if (minutes == null) return fallback;
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/**
 * Display clock with the app-language meridiem. Stored values can stay `AM` / `PM`.
 *
 * @param {number} hours24
 * @param {number | string} minutes
 * @param {{ withPeriod?: boolean }} [options]
 * @returns {string}
 */
export function formatClock12h(hours24, minutes, options = {}) {
  const withPeriod = options.withPeriod !== false;
  const h = ((Number(hours24) % 24) + 24) % 24;
  const isPm = h >= 12;
  let h12 = h % 12;
  if (h12 === 0) h12 = 12;
  const clock = `${h12}:${String(minutes).padStart(2, '0')}`;
  return withPeriod ? `${clock} ${appMeridiem(isPm)}` : clock;
}

/**
 * Localize a stored `9:00 AM` label for display.
 *
 * @param {string | null | undefined} time12h
 * @returns {string}
 */
export function localizeClockLabel(time12h) {
  const raw = String(time12h ?? '').trim();
  if (!raw) return '';
  const parsed = parseClock12h(raw);
  if (!parsed) return raw;
  let hours24 = parsed.hour % 12;
  if (parsed.isPm) hours24 += 12;
  return formatClock12h(hours24, parsed.minute);
}

/**
 * Compact clock: `9 AM` / `9:30 AM`, localized.
 *
 * @param {string | null | undefined} time12h
 * @returns {string}
 */
export function formatCompactClockLabel(time12h) {
  const raw = String(time12h ?? '').trim();
  if (!raw) return '';
  const parsed = parseClock12h(raw);
  if (!parsed) {
    const hhmm = raw.match(/^(\d{1,2}):(\d{2})/);
    if (!hhmm) return raw;
    return formatCompactClockFrom24(Number(hhmm[1]), hhmm[2]);
  }
  const meridiem = appMeridiem(parsed.isPm);
  if (parsed.minute === '00') return `${parsed.hour} ${meridiem}`;
  return `${parsed.hour}:${parsed.minute} ${meridiem}`;
}

/**
 * @param {number} hours24
 * @param {number | string} minutes
 * @returns {string}
 */
export function formatCompactClockFrom24(hours24, minutes) {
  const h = ((Number(hours24) % 24) + 24) % 24;
  const isPm = h >= 12;
  let h12 = h % 12;
  if (h12 === 0) h12 = 12;
  const min = String(minutes).padStart(2, '0');
  const meridiem = appMeridiem(isPm);
  if (min === '00') return `${h12} ${meridiem}`;
  return `${h12}:${min} ${meridiem}`;
}

/**
 * Tight compact clock used on time-off rows: `9AM` / `5:30PM`, localized.
 *
 * @param {string | null | undefined} hhmm
 * @returns {string}
 */
export function formatTightCompactClock(hhmm) {
  const raw = String(hhmm ?? '').trim();
  const match = raw.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return '';
  const hours24 = Number(match[1]);
  const minute = match[2];
  const h = ((hours24 % 24) + 24) % 24;
  const isPm = h >= 12;
  let h12 = h % 12;
  if (h12 === 0) h12 = 12;
  const meridiem = appMeridiem(isPm);
  if (minute === '00') return `${h12}${meridiem}`;
  return `${h12}:${minute}${meridiem}`;
}
