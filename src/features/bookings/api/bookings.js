import { i18n } from '../../../i18n';
import { supabase } from '../../../lib/supabase';
import { localYyyyMmDd, parseBookingStartLocalMs } from '../../home/utils/bookingStart';
import { JOB_STATUS, normalizeJobStatus } from '../constants/jobStatus';

/**
 * @typedef {object} BookingRow
 * @property {string} id
 * @property {string} scheduled_date
 * @property {string} start_time
 * @property {string} status
 * @property {string | null} service_name
 * @property {string | null} customer_name
 * @property {string | null} customer_phone
 * @property {string | null} customer_email
 * @property {string | null} customer_id
 * @property {string | null} customer_street_address
 * @property {string | null} customer_unit_apt
 * @property {string | null} customer_city
 * @property {string | null} customer_state
 * @property {string | null} customer_zip
 * @property {string | null} customer_vehicle_year
 * @property {string | null} customer_vehicle_make
 * @property {string | null} customer_vehicle_model
 * @property {number | null} [duration_minutes] booked length
 * @property {string | null} [job_started_at] server stamp when the job started
 * @property {string | null} [job_finished_at] server stamp when Done or Skip succeeded
 * @property {number | null} [actual_duration_seconds] whole seconds, sealed at mark complete
 * @property {string} [job_status] `not_started` | `on_the_way` | `in_progress` | `completed`
 * @property {string | null} [service_location_type] `shop` | `mobile`
 * @property {string | null} [work_handoff_status] `notified` | `skipped` while in progress
 * @property {string | null} [assigned_user_id] `auth.users.id` on the job; null is Unassigned
 * @property {string | null} [assigned_user_name] display name stamped on list/planner fetches
 * @property {boolean} [shop_can_assign] true when the shop has more than one assignable person
 */

/** Keep in sync with `formatBookingAddressForMaps` in `home/utils/bookingAddress.js`. */
export const BOOKING_LIST_SELECT =
  'id, scheduled_date, start_time, status, job_status, work_handoff_status, assigned_user_id, service_name, job_details, visit_job_count, service_location_type, customer_name, customer_phone, customer_email, customer_id, customer_street_address, customer_unit_apt, customer_city, customer_state, customer_zip, customer_vehicle_year, customer_vehicle_make, customer_vehicle_model, duration_minutes, job_started_at, job_finished_at, actual_duration_seconds, booking_payments (payment_status, paid_online_amount_cents, required_online_amount_cents, remaining_amount_cents)';

/**
 * @param {import('@supabase/supabase-js').PostgrestFilterBuilder} query
 * @param {string | null | undefined} assignedUserId
 * @param {{ includeUnassigned?: boolean }} [options]
 */
export function applyAssignedUserFilter(query, assignedUserId, options = {}) {
  const id = typeof assignedUserId === 'string' ? assignedUserId.trim() : '';
  if (!id) {
    return query;
  }
  if (options.includeUnassigned) {
    return query.or(`assigned_user_id.is.null,assigned_user_id.eq.${id}`);
  }
  return query.eq('assigned_user_id', id);
}

/** Planner day view — same columns as list (includes `duration_minutes`). */
export const PLANNER_BOOKING_SELECT = BOOKING_LIST_SELECT;

/** Month/week grid markers only — minimal payload. */
export const CALENDAR_COUNTS_SELECT = 'scheduled_date, status';

/** Day agenda cards under the calendar (same shape as list cards). */
export const CALENDAR_DAY_AGENDA_SELECT = BOOKING_LIST_SELECT;

/**
 * Confirmed bookings from today onward (calendar date); filter to true “upcoming” instants in JS.
 *
 * @param {string} businessId
 * @param {{ assignedUserId?: string | null; includeUnassigned?: boolean; statuses?: string[] }} [options]
 *   when `assignedUserId` is set, only that person's jobs (plus unassigned if asked).
 *   `statuses` defaults to confirmed so Home stays confirmed-only.
 * @returns {Promise<{ data: BookingRow[] | null, error: Error | null }>}
 */
export async function fetchConfirmedBookingsFromToday(businessId, options = {}) {
  const today = localYyyyMmDd();
  const statuses =
    Array.isArray(options.statuses) && options.statuses.length > 0
      ? options.statuses
      : ['confirmed'];

  const { data, error } = await applyAssignedUserFilter(
    supabase
      .from('bookings')
      .select(BOOKING_LIST_SELECT)
      .eq('business_id', businessId)
      .in('status', statuses)
      .gte('scheduled_date', today),
    options.assignedUserId,
    { includeUnassigned: options.includeUnassigned },
  )
    .order('scheduled_date', { ascending: true })
    .order('start_time', { ascending: true });

  return { data, error };
}

const PAST_LIST_LIMIT = 250;

/** Statuses shown on the Past tab (excludes cancelled — those use the Cancelled filter). */
const PAST_LIST_STATUSES = ['confirmed', 'completed', 'complete'];

function isPastListStatus(status) {
  const s = String(status ?? '').toLowerCase();
  return PAST_LIST_STATUSES.includes(s);
}

/**
 * Confirmed past appointments: calendar days before today (capped) plus **all** of today’s rows.
 * Split avoids a single `lte(today) + limit` query filling the limit with “today, late times” so
 * yesterday’s (and older) past bookings never load — which made the Past tab look empty.
 * Includes **completed** visits (many DBs move past appointments off `confirmed`).
 * Client filters to instants strictly before `nowMs` via `filterPastConfirmedRows`.
 *
 * @param {string} businessId
 * @returns {Promise<{ data: BookingRow[] | null, error: Error | null }>}
 */
export async function fetchPastConfirmedBookingsForBusiness(businessId) {
  const today = localYyyyMmDd();

  const priorPromise = supabase
    .from('bookings')
    .select(BOOKING_LIST_SELECT)
    .eq('business_id', businessId)
    .in('status', PAST_LIST_STATUSES)
    .lt('scheduled_date', today)
    .order('scheduled_date', { ascending: false })
    .order('start_time', { ascending: false })
    .limit(PAST_LIST_LIMIT);

  const todayPromise = supabase
    .from('bookings')
    .select(BOOKING_LIST_SELECT)
    .eq('business_id', businessId)
    .in('status', PAST_LIST_STATUSES)
    .eq('scheduled_date', today);

  const [{ data: priorRows, error: priorError }, { data: todayRows, error: todayError }] =
    await Promise.all([priorPromise, todayPromise]);

  const error = priorError ?? todayError;
  const merged = [...(todayRows ?? []), ...(priorRows ?? [])];

  return { data: merged, error };
}

/**
 * All bookings on a calendar day (any status) for the day planner.
 *
 * @param {string} businessId
 * @param {string} yyyyMmDd - local calendar date `YYYY-MM-DD`
 * @param {{ assignedUserId?: string | null; includeUnassigned?: boolean }} [options]
 * @returns {Promise<{ data: BookingRow[] | null, error: Error | null }>}
 */
export async function fetchBookingsForPlannerDay(businessId, yyyyMmDd, options = {}) {
  const { data, error } = await applyAssignedUserFilter(
    supabase
      .from('bookings')
      .select(PLANNER_BOOKING_SELECT)
      .eq('business_id', businessId)
      .eq('scheduled_date', yyyyMmDd),
    options.assignedUserId,
    { includeUnassigned: options.includeUnassigned },
  ).order('start_time', { ascending: true });

  return { data, error };
}

/**
 * Appointment counts by day for a calendar span (month or week).
 *
 * @param {string} businessId
 * @param {string} startYyyyMmDd
 * @param {string} endYyyyMmDd
 * @param {{ assignedUserId?: string | null; includeUnassigned?: boolean }} [options]
 * @returns {Promise<{ data: Pick<BookingRow, 'scheduled_date' | 'status'>[] | null, error: Error | null }>}
 */
export async function fetchBookingsCountsForCalendarRange(
  businessId,
  startYyyyMmDd,
  endYyyyMmDd,
  options = {},
) {
  const { data, error } = await applyAssignedUserFilter(
    supabase
      .from('bookings')
      .select(CALENDAR_COUNTS_SELECT)
      .eq('business_id', businessId)
      .gte('scheduled_date', startYyyyMmDd)
      .lte('scheduled_date', endYyyyMmDd),
    options.assignedUserId,
    { includeUnassigned: options.includeUnassigned },
  );

  return { data, error };
}

/**
 * One calendar month (or custom window) for the list tab — user extends via Load more.
 *
 * @param {string} businessId
 * @param {'upcoming' | 'past' | 'cancelled'} filter
 * @param {string} startYyyyMmDd
 * @param {string} endYyyyMmDd
 * @param {{ assignedUserId?: string | null; includeUnassigned?: boolean }} [options]
 * @returns {Promise<{ data: BookingRow[] | null, error: Error | null }>}
 */
export async function fetchBookingsForListWindow(
  businessId,
  filter,
  startYyyyMmDd,
  endYyyyMmDd,
  options = {},
) {
  const scope = {
    assignedUserId: options.assignedUserId,
    includeUnassigned: options.includeUnassigned,
  };

  if (filter === 'upcoming') {
    const { data, error } = await applyAssignedUserFilter(
      supabase
        .from('bookings')
        .select(BOOKING_LIST_SELECT)
        .eq('business_id', businessId)
        .in('status', ['confirmed', 'requested'])
        .gte('scheduled_date', startYyyyMmDd)
        .lte('scheduled_date', endYyyyMmDd),
      scope.assignedUserId,
      { includeUnassigned: scope.includeUnassigned },
    )
      .order('scheduled_date', { ascending: true })
      .order('start_time', { ascending: true });

    return { data, error };
  }

  if (filter === 'past') {
    const { data, error } = await applyAssignedUserFilter(
      supabase
        .from('bookings')
        .select(BOOKING_LIST_SELECT)
        .eq('business_id', businessId)
        .in('status', PAST_LIST_STATUSES)
        .gte('scheduled_date', startYyyyMmDd)
        .lte('scheduled_date', endYyyyMmDd),
      scope.assignedUserId,
      { includeUnassigned: scope.includeUnassigned },
    )
      .order('scheduled_date', { ascending: false })
      .order('start_time', { ascending: false });

    return { data, error };
  }

  if (filter === 'cancelled') {
    const { data, error } = await applyAssignedUserFilter(
      supabase
        .from('bookings')
        .select(BOOKING_LIST_SELECT)
        .eq('business_id', businessId)
        .in('status', ['cancelled', 'canceled'])
        .gte('scheduled_date', startYyyyMmDd)
        .lte('scheduled_date', endYyyyMmDd),
      scope.assignedUserId,
      { includeUnassigned: scope.includeUnassigned },
    )
      .order('scheduled_date', { ascending: false })
      .order('start_time', { ascending: false });

    return { data, error };
  }

  return { data: [], error: null };
}

/**
 * @param {BookingRow[] | null | undefined} rows
 * @param {number} nowMs
 * @returns {BookingRow[]}
 */
export function filterPastConfirmedRows(rows, nowMs) {
  const out = [];
  for (const row of rows ?? []) {
    if (!isPastListStatus(row.status)) {
      continue;
    }
    const ms = parseBookingStartLocalMs(row.scheduled_date, row.start_time);
    if (!Number.isFinite(ms) || ms >= nowMs) {
      continue;
    }
    out.push(row);
  }
  out.sort((a, b) => {
    const mb = parseBookingStartLocalMs(b.scheduled_date, b.start_time);
    const ma = parseBookingStartLocalMs(a.scheduled_date, a.start_time);
    return mb - ma;
  });
  return out;
}

/**
 * Cancelled rows, most recently scheduled first (for quick glance at latest changes).
 *
 * @param {string} businessId
 * @param {{ assignedUserId?: string | null; includeUnassigned?: boolean }} [options]
 * @returns {Promise<{ data: BookingRow[] | null, error: Error | null }>}
 */
export async function fetchCancelledBookingsForBusiness(businessId, options = {}) {
  const { data, error } = await applyAssignedUserFilter(
    supabase
      .from('bookings')
      .select(BOOKING_LIST_SELECT)
      .eq('business_id', businessId)
      .in('status', ['cancelled', 'canceled']),
    options.assignedUserId,
    { includeUnassigned: options.includeUnassigned },
  )
    .order('scheduled_date', { ascending: false })
    .order('start_time', { ascending: false });

  return { data, error };
}

/**
 * @param {BookingRow[] | null | undefined} rows
 * @returns {BookingRow[]}
 */
export function sortCancelledBookingsForList(rows) {
  const list = [...(rows ?? [])];
  list.sort((a, b) => {
    const mb = parseBookingStartLocalMs(b.scheduled_date, b.start_time);
    const ma = parseBookingStartLocalMs(a.scheduled_date, a.start_time);
    return mb - ma;
  });
  return list;
}

/**
 * @param {BookingRow[]} rows
 * @param {number} nowMs
 * @returns {{ upcoming: BookingRow[]; next: BookingRow | null }}
 */
export function partitionUpcomingConfirmed(rows, nowMs) {
  const upcoming = [];
  for (const row of rows) {
    if (row.status !== 'confirmed') {
      continue;
    }
    const ms = parseBookingStartLocalMs(row.scheduled_date, row.start_time);
    if (!Number.isFinite(ms) || ms < nowMs) {
      continue;
    }
    upcoming.push(row);
  }
  upcoming.sort((a, b) => {
    const ma = parseBookingStartLocalMs(a.scheduled_date, a.start_time);
    const mb = parseBookingStartLocalMs(b.scheduled_date, b.start_time);
    return ma - mb;
  });
  return {
    upcoming,
    next: upcoming[0] ?? null,
  };
}

/**
 * Bookings list upcoming tab. Confirmed visits still drop off once their start time has passed.
 * A request stays through the end of its calendar day.
 *
 * @param {BookingRow[]} rows
 * @param {number} nowMs
 * @returns {{ upcoming: BookingRow[]; next: BookingRow | null }}
 */
export function partitionUpcomingBookings(rows, nowMs) {
  const { upcoming: confirmed } = partitionUpcomingConfirmed(rows, nowMs);
  const todayKey = localYyyyMmDd(new Date(nowMs));
  const requested = [];
  for (const row of rows ?? []) {
    if (String(row.status ?? '').toLowerCase() !== 'requested') {
      continue;
    }
    const date = String(row.scheduled_date ?? '')
      .trim()
      .slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < todayKey) {
      continue;
    }
    requested.push(row);
  }
  const upcoming = [...confirmed, ...requested];
  upcoming.sort((a, b) => {
    const ma = parseBookingStartLocalMs(a.scheduled_date, a.start_time);
    const mb = parseBookingStartLocalMs(b.scheduled_date, b.start_time);
    return ma - mb;
  });
  return {
    upcoming,
    next: upcoming[0] ?? null,
  };
}

const DEFAULT_DURATION_MINUTES_WHEN_MISSING = 120;

/**
 * @param {BookingRow} row
 */
function resolvedDurationMinutes(row) {
  const n = Number(row?.duration_minutes);
  if (Number.isFinite(n) && n > 0) {
    return n;
  }
  return DEFAULT_DURATION_MINUTES_WHEN_MISSING;
}

/**
 * Expected end instant (start + duration) in local time; used for “in progress” on Home.
 *
 * @param {BookingRow} row
 * @returns {number}
 */
export function bookingExpectedEndMs(row) {
  const start = parseBookingStartLocalMs(row.scheduled_date, row.start_time);
  if (!Number.isFinite(start)) {
    return NaN;
  }
  return start + resolvedDurationMinutes(row) * 60_000;
}

/**
 * Home hero: prefer an open lifecycle job (`on_the_way` / `in_progress`) so a detailer
 * running behind does not jump to the next appointment early; otherwise a confirmed visit
 * still inside its expected time window; otherwise the earliest future confirmed visit.
 *
 * @param {BookingRow[]} rows
 * @param {number} nowMs
 * @returns {{
 *   spotlight: BookingRow | null;
 *   spotlightMode: 'in_progress' | 'upcoming' | 'none';
 *   upcoming: BookingRow[];
 *   upcomingCount: number;
 * }}
 */
export function pickHomeSpotlight(rows, nowMs) {
  const { upcoming, next: nextUpcoming } = partitionUpcomingConfirmed(rows, nowMs);
  const upcomingCount = upcoming.length;

  const confirmed = (rows ?? []).filter(
    (r) => String(r.status ?? '').toLowerCase() === 'confirmed',
  );

  /** @type {{ row: BookingRow; start: number; jobStatus: string }[]} */
  const lifecycleActive = [];
  for (const row of confirmed) {
    const jobStatus = normalizeJobStatus(row.job_status);
    if (jobStatus !== JOB_STATUS.ON_THE_WAY && jobStatus !== JOB_STATUS.IN_PROGRESS) {
      continue;
    }
    const start = parseBookingStartLocalMs(row.scheduled_date, row.start_time);
    lifecycleActive.push({
      row,
      start: Number.isFinite(start) ? start : Number.POSITIVE_INFINITY,
      jobStatus,
    });
  }
  lifecycleActive.sort((a, b) => a.start - b.start);
  const lifecycleCurrent = lifecycleActive[0] ?? null;
  if (lifecycleCurrent) {
    return {
      spotlight: lifecycleCurrent.row,
      spotlightMode:
        lifecycleCurrent.jobStatus === JOB_STATUS.IN_PROGRESS ? 'in_progress' : 'upcoming',
      upcoming,
      upcomingCount,
    };
  }

  const inProgress = [];
  for (const row of confirmed) {
    const start = parseBookingStartLocalMs(row.scheduled_date, row.start_time);
    if (!Number.isFinite(start) || start > nowMs) {
      continue;
    }
    const end = bookingExpectedEndMs(row);
    if (!Number.isFinite(end) || nowMs >= end) {
      continue;
    }
    inProgress.push({ row, start });
  }
  inProgress.sort((a, b) => a.start - b.start);
  const current = inProgress[0]?.row ?? null;

  if (current) {
    return {
      spotlight: current,
      spotlightMode: 'in_progress',
      upcoming,
      upcomingCount,
    };
  }

  return {
    spotlight: nextUpcoming,
    spotlightMode: nextUpcoming ? 'upcoming' : 'none',
    upcoming,
    upcomingCount,
  };
}

export function bookingTitleLine(booking) {
  const name = booking.customer_name?.trim() || i18n.t('common.customer');
  const service = booking.service_name?.trim() || i18n.t('common.service');
  return `${name} — ${service}`;
}

/** Counts toward Free cap: confirmed + completed (Past tab family; excludes canceled). */
const FREE_TIER_COUNT_STATUSES = ['confirmed', 'completed', 'complete'];

/**
 * Head-count for Free-tier usage UI. **Keep aligned** with server `/api/public/bookings` caps.
 *
 * @param {string} businessId
 * @returns {Promise<{ count: number; error: Error | null }>}
 */
export async function fetchFreeTierBookingCountForBusiness(businessId) {
  const { count, error } = await supabase
    .from('bookings')
    .select('id', { count: 'exact', head: true })
    .eq('business_id', businessId)
    .in('status', FREE_TIER_COUNT_STATUSES);

  const resolved = typeof count === 'number' ? count : 0;

  if (error) {
    return {
      count: 0,
      error: new Error(error.message ?? i18n.t('errors.couldNotCountBookings')),
    };
  }

  return { count: resolved, error: null };
}

const COMPLETED_BOOKING_STATUSES = ['completed', 'complete'];

/**
 * Head-count of completed bookings. Used as the lifetime "happy moments" signal for the
 * app-store review prompt, so long-time owners qualify immediately (not just activity
 * counted after the feature shipped).
 *
 * @param {string} businessId
 * @returns {Promise<{ count: number; error: Error | null }>}
 */
export async function fetchCompletedBookingCountForBusiness(businessId) {
  const { count, error } = await supabase
    .from('bookings')
    .select('id', { count: 'exact', head: true })
    .eq('business_id', businessId)
    .in('status', COMPLETED_BOOKING_STATUSES);

  const resolved = typeof count === 'number' ? count : 0;

  if (error) {
    return {
      count: 0,
      error: new Error(error.message ?? i18n.t('errors.couldNotCountCompletedBookings')),
    };
  }

  return { count: resolved, error: null };
}
