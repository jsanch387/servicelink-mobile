import { Platform } from 'react-native';
import { i18n } from '../../../i18n';
import { formatBookingAddressForMaps } from '../../home/utils/bookingAddress';
import { fetchConfirmedBookingsFromToday, partitionUpcomingBookings } from '../api/bookings';
import { isCalendarModuleMissing } from '../booking-details/utils/addBookingToPhoneCalendar';
import { buildPhoneCalendarEvent } from '../booking-details/utils/buildPhoneCalendarEvent';
import { markPhoneCalendarSynced, readPhoneCalendarSyncRecord } from './phoneCalendarSyncStorage';

const CALENDAR_TITLE = 'ServiceLink';

/**
 * @param {{ color?: string }} calendar
 */
function isFaintCalendar(calendar) {
  const color = String(calendar?.color ?? '').toUpperCase();
  return color === '#FAFAFA' || color === '#FFFFFF';
}

/** @type {Promise<void>} */
let syncTail = Promise.resolve();

/**
 * @template T
 * @param {() => Promise<T>} task
 * @returns {Promise<T>}
 */
function enqueueSync(task) {
  const run = syncTail.then(task, task);
  syncTail = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

/**
 * @param {string} code
 * @param {string} message
 * @param {Record<string, unknown>} [extra]
 */
function syncError(code, message, extra = {}) {
  const error = new Error(message);
  error.code = code;
  Object.assign(error, extra);
  return error;
}

/**
 * @param {object[]} bookings
 * @returns {Array<{ bookingId: string } & ReturnType<typeof buildPhoneCalendarEvent>>}
 */
export function eventsForUpcomingBookings(bookings) {
  return (bookings ?? [])
    .map((booking) => {
      const event = buildPhoneCalendarEvent({
        address: formatBookingAddressForMaps(booking),
        customerName: booking.customer_name,
        durationMinutes: booking.duration_minutes,
        scheduledDate: booking.scheduled_date,
        serviceName: booking.service_name,
        startTime: booking.start_time,
      });
      const bookingId = String(booking?.id ?? '').trim();
      if (!event || !bookingId) {
        return null;
      }
      return { bookingId, ...event };
    })
    .filter(Boolean);
}

/**
 * @param {object} input
 * @param {string} input.userId
 * @param {string} input.businessId
 * @param {string | null} [input.assignedUserId]
 * @param {boolean} [input.includeUnassigned]
 */
export async function syncJobsToPhoneCalendar({
  userId,
  businessId,
  assignedUserId = null,
  includeUnassigned = false,
}) {
  if (!businessId) {
    throw syncError('no-business', i18n.t('notifications.addBusinessBeforeSync'));
  }

  const Calendar = loadCalendar();
  const permission = await requestPermission(Calendar);
  if (!permission?.granted) {
    throw syncError('denied', i18n.t('notifications.allowCalendarAccess'), {
      canAskAgain: permission?.canAskAgain !== false,
    });
  }

  const upcoming = await loadUpcomingBookings({ businessId, assignedUserId, includeUnassigned });
  if (upcoming.length === 0) {
    throw syncError('empty', i18n.t('notifications.noUpcomingJobsToAdd'));
  }

  const desired = eventsForUpcomingBookings(upcoming);
  if (desired.length === 0) {
    throw syncError('needs-time', i18n.t('notifications.addTimeBeforeSync'));
  }

  await enqueueSync(async () => {
    const saved = await readPhoneCalendarSyncRecord(userId);
    await reconcileAndSave(Calendar, userId, desired, saved?.events ?? {});
  });
}

/**
 * Updates the phone calendar after the user has already connected it.
 * Skips the permission prompt and does nothing when sync is off.
 *
 * @param {object} input
 * @param {string} input.userId
 * @param {string} input.businessId
 * @param {string | null} [input.assignedUserId]
 * @param {boolean} [input.includeUnassigned]
 */
export async function refreshPhoneCalendar({
  userId,
  businessId,
  assignedUserId = null,
  includeUnassigned = false,
}) {
  if (!businessId) {
    return;
  }
  const saved = await readPhoneCalendarSyncRecord(userId);
  if (!saved?.enabled) {
    return;
  }

  let Calendar;
  try {
    Calendar = loadCalendar();
    const permission = await ensureCalendarAccess(Calendar);
    if (!permission?.granted) {
      return;
    }
  } catch (error) {
    if (isCalendarModuleMissing(error)) {
      return;
    }
    return;
  }

  try {
    await wait(700);
    const upcoming = await loadUpcomingBookings({
      businessId,
      assignedUserId,
      includeUnassigned,
    });
    const desired = eventsForUpcomingBookings(upcoming);
    await enqueueSync(async () => {
      const latest = await readPhoneCalendarSyncRecord(userId);
      await reconcileAndSave(Calendar, userId, desired, latest?.events ?? saved.events ?? {});
    });
  } catch (error) {
    if (isCalendarModuleMissing(error)) {
      return;
    }
    console.warn('Phone calendar refresh failed', error);
  }
}

/**
 * @param {number} ms
 */
function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/**
 * @param {typeof import('expo-calendar/legacy')} Calendar
 * @param {string} userId
 * @param {ReturnType<typeof eventsForUpcomingBookings>} desired
 * @param {Record<string, { eventId?: string, fingerprint?: string }>} savedEvents
 */
async function reconcileAndSave(Calendar, userId, desired, savedEvents) {
  if (Platform.OS === 'android') {
    const primaryId = await findPrimaryAndroidCalendarId(Calendar);
    if (primaryId) {
      try {
        await writeDesiredEvents(Calendar, userId, desired, savedEvents, primaryId);
        if (await calendarHasDesiredEvents(Calendar, primaryId, desired)) {
          await removeLocalServiceLinkCalendars(Calendar, primaryId);
          return;
        }
      } catch (error) {
        console.warn('Phone calendar could not use the main Android calendar', error);
      }
    }
  }

  const calendarId = await ensureServiceLinkCalendar(Calendar);
  await writeDesiredEvents(Calendar, userId, desired, savedEvents, calendarId);
}

/**
 * @param {typeof import('expo-calendar/legacy')} Calendar
 * @param {string} userId
 * @param {ReturnType<typeof eventsForUpcomingBookings>} desired
 * @param {Record<string, { eventId?: string, fingerprint?: string }>} savedEvents
 * @param {string} calendarId
 */
async function writeDesiredEvents(Calendar, userId, desired, savedEvents, calendarId) {
  const deviceEvents = await listServiceLinkEvents(Calendar, [calendarId]);
  const known = {};

  for (const item of desired) {
    const matches = deviceEvents.filter((event) => eventsMatch(event, item));
    const keeper =
      matches.find(
        (event) => !event.calendarId || String(event.calendarId) === String(calendarId),
      ) ?? null;
    for (const extra of matches) {
      if (keeper && String(extra.id) === String(keeper.id)) {
        continue;
      }
      try {
        await Calendar.deleteEventAsync(String(extra.id));
      } catch {
        // Already removed on the phone.
      }
    }
    if (keeper?.id) {
      known[item.bookingId] = {
        eventId: String(keeper.id),
        fingerprint: fingerprint(item),
      };
    }
  }

  for (const [bookingId, saved] of Object.entries(savedEvents)) {
    if (known[bookingId]?.eventId || !saved?.eventId) {
      continue;
    }
    const stillThere = deviceEvents.some(
      (event) =>
        String(event.id) === String(saved.eventId) &&
        String(event.calendarId) === String(calendarId),
    );
    if (stillThere) {
      known[bookingId] = saved;
    }
  }

  /** @type {Record<string, { eventId: string, fingerprint: string }>} */
  const next = {};
  for (const item of desired) {
    const saved = known[item.bookingId];
    const fp = fingerprint(item);
    if (saved?.eventId && saved.fingerprint === fp) {
      next[item.bookingId] = { eventId: saved.eventId, fingerprint: fp };
      continue;
    }
    if (saved?.eventId) {
      try {
        await Calendar.updateEventAsync(saved.eventId, eventPayload(item));
        next[item.bookingId] = { eventId: saved.eventId, fingerprint: fp };
        continue;
      } catch {
        // The phone event is gone. Create it again below.
      }
    }
    const eventId = await Calendar.createEventAsync(calendarId, eventPayload(item));
    next[item.bookingId] = { eventId: String(eventId), fingerprint: fp };
  }

  for (const [bookingId, saved] of Object.entries(known)) {
    if (next[bookingId] || !saved?.eventId) {
      continue;
    }
    try {
      await Calendar.deleteEventAsync(saved.eventId);
    } catch {
      // Already removed on the phone.
    }
  }

  await markPhoneCalendarSynced(userId, next);
}

/**
 * @param {{ title?: string, startDate?: string | Date, id?: string }} deviceEvent
 * @param {{ title: string, startDate: Date }} desired
 */
function eventsMatch(deviceEvent, desired) {
  if (!deviceEvent?.id || deviceEvent.title !== desired.title) {
    return false;
  }
  const start = new Date(deviceEvent.startDate).getTime();
  return Number.isFinite(start) && Math.abs(start - desired.startDate.getTime()) < 60_000;
}

/**
 * @param {{ title: string, startDate: Date, endDate: Date, location?: string, notes?: string }} event
 */
function eventPayload(event) {
  const timeZone = deviceTimeZone();
  return {
    title: event.title,
    startDate: event.startDate,
    endDate: event.endDate,
    availability: 'busy',
    ...(event.location ? { location: event.location } : {}),
    ...(event.notes ? { notes: event.notes } : {}),
    ...(timeZone ? { timeZone, endTimeZone: timeZone } : {}),
  };
}

function deviceTimeZone() {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return typeof zone === 'string' && zone.trim() ? zone : undefined;
  } catch {
    return undefined;
  }
}

/**
 * @param {{ title: string, startDate: Date, endDate: Date, location?: string, notes?: string }} event
 */
function fingerprint(event) {
  return [
    event.title,
    event.startDate.getTime(),
    event.endDate.getTime(),
    event.location ?? '',
    event.notes ?? '',
  ].join('|');
}

/**
 * @param {object} input
 * @param {string} input.businessId
 * @param {string | null} [input.assignedUserId]
 * @param {boolean} [input.includeUnassigned]
 */
async function loadUpcomingBookings({ businessId, assignedUserId, includeUnassigned }) {
  const { data, error } = await fetchConfirmedBookingsFromToday(businessId, {
    statuses: ['confirmed', 'requested'],
    assignedUserId,
    includeUnassigned,
  });
  if (error) {
    throw error;
  }
  return partitionUpcomingBookings(data ?? [], Date.now()).upcoming;
}

function loadCalendar() {
  return require('expo-calendar/legacy');
}

/**
 * @param {typeof import('expo-calendar/legacy')} Calendar
 */
async function requestPermission(Calendar) {
  try {
    return await Calendar.requestCalendarPermissionsAsync();
  } catch (error) {
    if (isCalendarModuleMissing(error)) {
      throw error;
    }
    throw error;
  }
}

/**
 * Android can report calendar access as missing on a later check even after the
 * user already allowed it. Asking again does not show a prompt when access is granted.
 *
 * @param {typeof import('expo-calendar/legacy')} Calendar
 */
async function ensureCalendarAccess(Calendar) {
  try {
    const current = await Calendar.getCalendarPermissionsAsync();
    if (current?.granted) {
      return current;
    }
  } catch (error) {
    if (isCalendarModuleMissing(error)) {
      throw error;
    }
  }
  return requestPermission(Calendar);
}

/**
 * @param {typeof import('expo-calendar/legacy')} Calendar
 * @param {string} calendarId
 */
async function listServiceLinkEvents(Calendar, calendarIds) {
  const start = new Date();
  start.setMonth(start.getMonth() - 1);
  const end = new Date();
  end.setFullYear(end.getFullYear() + 2);
  try {
    return (await Calendar.getEventsAsync(calendarIds, start, end)) ?? [];
  } catch {
    return [];
  }
}

/**
 * @param {typeof import('expo-calendar/legacy')} Calendar
 * @returns {Promise<string>}
 */
async function ensureServiceLinkCalendar(Calendar) {
  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const owned = (calendars ?? []).filter(
    (calendar) =>
      calendar?.title === CALENDAR_TITLE && calendar.allowsModifications !== false && calendar.id,
  );

  if (Platform.OS === 'android' && owned.length > 0) {
    const visible = owned.find(
      (calendar) => calendar.isVisible !== false && !isFaintCalendar(calendar),
    );
    const target = visible ?? owned[0];
    for (const extra of owned) {
      if (String(extra.id) === String(target.id)) {
        continue;
      }
      try {
        await Calendar.deleteCalendarAsync(extra.id);
      } catch {
        // Leave the extra calendar if the phone will not remove it.
      }
    }
    try {
      await Calendar.updateCalendarAsync(target.id, {
        isVisible: true,
        isSynced: true,
      });
    } catch {
      // The calendar is already one the phone can display.
    }
    return target.id;
  }

  if (owned[0]?.id) {
    return owned[0].id;
  }

  const details = {
    title: CALENDAR_TITLE,
    color: '#fafafa',
    entityType: Calendar.EntityTypes.EVENT,
    name: 'servicelink',
    accessLevel: Calendar.CalendarAccessLevel.OWNER,
  };

  if (Platform.OS === 'ios') {
    const sources = (await Calendar.getSourcesAsync()) ?? [];
    const source =
      sources.find((item) => item?.type === Calendar.SourceType.CALDAV) ||
      sources.find((item) => item?.type === Calendar.SourceType.LOCAL) ||
      sources[0];
    if (source) {
      details.sourceId = source.id;
      details.source = source;
    }
  } else {
    details.source = {
      name: CALENDAR_TITLE,
      isLocalAccount: true,
    };
    details.ownerAccount = CALENDAR_TITLE;
    details.isVisible = true;
    details.isSynced = true;
    details.color = '#4285F4';
  }

  return Calendar.createCalendarAsync(details);
}

/**
 * The calendar the Android Calendar app already shows.
 *
 * @param {typeof import('expo-calendar/legacy')} Calendar
 * @returns {Promise<string | null>}
 */
async function findPrimaryAndroidCalendarId(Calendar) {
  const calendars = (await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT)) ?? [];
  const writable = calendars.filter(
    (calendar) =>
      calendar?.id && calendar.allowsModifications !== false && calendar.isVisible !== false,
  );
  const google = writable.filter(
    (calendar) => String(calendar.source?.type ?? '') === 'com.google',
  );
  const chosen =
    google.find((calendar) => calendar.isPrimary) ||
    writable.find((calendar) => calendar.isPrimary && calendar.source?.isLocalAccount !== true) ||
    google[0] ||
    null;
  return chosen?.id ? String(chosen.id) : null;
}

/**
 * @param {typeof import('expo-calendar/legacy')} Calendar
 * @param {string} calendarId
 * @param {ReturnType<typeof eventsForUpcomingBookings>} desired
 */
async function calendarHasDesiredEvents(Calendar, calendarId, desired) {
  const events = await listServiceLinkEvents(Calendar, [calendarId]);
  return desired.every((item) => events.some((event) => eventsMatch(event, item)));
}

/**
 * @param {typeof import('expo-calendar/legacy')} Calendar
 * @param {string} keepCalendarId
 */
async function removeLocalServiceLinkCalendars(Calendar, keepCalendarId) {
  const calendars = (await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT)) ?? [];
  for (const calendar of calendars) {
    if (
      calendar?.title !== CALENDAR_TITLE ||
      !calendar.id ||
      String(calendar.id) === String(keepCalendarId)
    ) {
      continue;
    }
    try {
      await Calendar.deleteCalendarAsync(calendar.id);
    } catch {
      // The old ServiceLink calendar can stay if the phone will not remove it.
    }
  }
}
