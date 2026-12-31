import { appDateLocale, i18n } from '../../../i18n';

/**
 * Combines Postgres `date` + `time` as one instant using the **device local** timezone.
 * Good enough until you add `timestamptz` + business timezone on the server.
 *
 * @param {string} scheduledDate - e.g. "2026-04-04"
 * @param {string} startTime - e.g. "10:00:00"
 * @returns {number} epoch ms, or NaN if invalid
 */
export function parseBookingStartLocalMs(scheduledDate, startTime) {
  if (scheduledDate == null) {
    return NaN;
  }
  const dRaw = String(scheduledDate).trim();
  if (!dRaw) {
    return NaN;
  }
  const datePart = dRaw.includes('T') ? dRaw.split('T')[0] : dRaw.slice(0, 10);
  let rawTime =
    startTime == null || String(startTime).trim() === '' ? '00:00:00' : String(startTime).trim();
  rawTime = rawTime.replace(/\.\d+/, '').replace(/[zZ]$/, '');
  rawTime = rawTime.replace(/[+-]\d{2}:?\d{2}$/, '').trim();
  let timePart = rawTime.length >= 8 && rawTime.includes(':') ? rawTime.slice(0, 8) : rawTime;
  if (/^\d{1,2}:\d{2}$/.test(timePart)) {
    const [h, m] = timePart.split(':');
    timePart = `${h.padStart(2, '0')}:${m}:00`;
  }
  const isoLocal = `${datePart}T${timePart}`;
  const t = new Date(isoLocal);
  const ms = t.getTime();
  return Number.isFinite(ms) ? ms : NaN;
}

export function localYyyyMmDd(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Normalize Postgres `date` or ISO datetime strings to a calendar `YYYY-MM-DD` for comparisons.
 *
 * @param {unknown} scheduledDate
 * @returns {string} `YYYY-MM-DD` or `''` if not parseable
 */
export function calendarYyyyMmDdFromScheduledDate(scheduledDate) {
  if (scheduledDate == null) {
    return '';
  }
  const s = String(scheduledDate).trim();
  if (s.length >= 10 && /^\d{4}-\d{2}-\d{2}/.test(s)) {
    return s.slice(0, 10);
  }
  return '';
}

/**
 * Keep only rows whose `scheduled_date` falls on the given local calendar day.
 *
 * @param {object[] | null | undefined} rows
 * @param {string} yyyyMmDd
 * @returns {object[]}
 */
export function filterBookingsToCalendarDay(rows, yyyyMmDd) {
  if (yyyyMmDd == null || typeof yyyyMmDd !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(yyyyMmDd)) {
    return [];
  }
  return (rows ?? []).filter(
    (r) => calendarYyyyMmDdFromScheduledDate(r?.scheduled_date) === yyyyMmDd,
  );
}

/**
 * @param {number} startMs
 * @param {number} nowMs
 */
export function formatStartsRelative(startMs, nowMs) {
  const diff = startMs - nowMs;
  if (!Number.isFinite(diff)) {
    return '';
  }
  const mins = Math.max(0, Math.round(diff / 60000));
  if (mins < 1) {
    return i18n.t('home.startingSoon');
  }
  if (mins < 60) {
    return i18n.t('home.startsInMins', { count: mins });
  }
  const hours = Math.round(mins / 60);
  if (hours < 48) {
    return i18n.t('home.startsInHours', { count: hours });
  }
  const days = Math.round(hours / 24);
  return i18n.t('home.startsInDays', { count: days });
}

function startOfLocalDayMs(ms) {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/**
 * Human-readable “when” for the home Next Up card: calendar + clock first, not “starts in 72 hours”.
 *
 * @param {number} startMs
 * @param {number} nowMs
 */
export function formatNextUpWhenLine(startMs, nowMs) {
  if (!Number.isFinite(startMs) || !Number.isFinite(nowMs)) {
    return '';
  }
  const diff = startMs - nowMs;
  if (diff < 0) {
    return '';
  }
  if (diff < 45_000) {
    return i18n.t('home.startingSoon');
  }

  const start = new Date(startMs);
  const now = new Date(nowMs);
  const locale = appDateLocale(i18n.language);
  const timePart = start.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' });

  const dayDiff = Math.round((startOfLocalDayMs(startMs) - startOfLocalDayMs(nowMs)) / 86400000);

  if (dayDiff === 0) {
    if (diff < 60 * 60 * 1000) {
      const mins = Math.max(1, Math.round(diff / 60000));
      return i18n.t('home.inMins', { time: timePart, count: mins });
    }
    return i18n.t('home.todayAt', { time: timePart });
  }
  if (dayDiff === 1) {
    return i18n.t('home.tomorrowAt', { time: timePart });
  }
  if (dayDiff >= 2 && dayDiff <= 6) {
    const datePart = start.toLocaleDateString(locale, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
    return i18n.t('home.dateAt', { date: datePart, time: timePart });
  }

  const includeYear = start.getFullYear() !== now.getFullYear();
  const datePart = start.toLocaleDateString(locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    ...(includeYear ? { year: 'numeric' } : {}),
  });
  return i18n.t('home.dateAt', { date: datePart, time: timePart });
}

/**
 * Second line under the customer name when a visit is in progress (badge above shows “Happening now”).
 *
 * @param {number} startMs
 */
export function formatInProgressSubtitle(startMs) {
  if (!Number.isFinite(startMs)) {
    return '';
  }
  const timePart = new Date(startMs).toLocaleTimeString(appDateLocale(i18n.language), {
    hour: 'numeric',
    minute: '2-digit',
  });
  return i18n.t('home.startedAt', { time: timePart });
}
