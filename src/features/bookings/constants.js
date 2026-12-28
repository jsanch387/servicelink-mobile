import { i18n } from '../../i18n';

/** @typedef {'upcoming' | 'past' | 'cancelled'} BookingsListFilter */

/** @type {BookingsListFilter} */
export const BOOKINGS_FILTER_UPCOMING = 'upcoming';

/** @type {BookingsListFilter} */
export const BOOKINGS_FILTER_PAST = 'past';

/** @type {BookingsListFilter} */
export const BOOKINGS_FILTER_CANCELLED = 'cancelled';

export const BOOKINGS_FILTER_OPTIONS = [
  { id: BOOKINGS_FILTER_UPCOMING, labelKey: 'bookings.filterUpcoming' },
  { id: BOOKINGS_FILTER_PAST, labelKey: 'bookings.filterPast' },
  { id: BOOKINGS_FILTER_CANCELLED, labelKey: 'bookings.filterCanceled' },
];

/** Horizontal inset for list mode (tabs + scroll content); cards span this width. */
export const BOOKINGS_LIST_SCREEN_PADDING = 16;

/**
 * Max bookings on **Free** before server blocks new owner bookings — keep aligned with
 * `POST /api/public/bookings` / web cap (mobile has no separate quota API yet).
 */
export const FREE_TIER_BOOKINGS_LIMIT = 5;

/**
 * App Store–safe copy for the free-tier bookings cap (no upgrade / pricing language).
 *
 * @param {number} [limit]
 */
export function freeTierBookingsLimitCopy(limit = FREE_TIER_BOOKINGS_LIMIT) {
  return {
    alertTitle: i18n.t('bookings.limitReachedTitle'),
    alertMessage: i18n.t('bookings.limitReachedBody', { limit }),
  };
}

/** @typedef {'list' | 'calendar'} BookingsViewMode */

/** @type {BookingsViewMode} */
export const BOOKINGS_VIEW_LIST = 'list';

/** @type {BookingsViewMode} */
export const BOOKINGS_VIEW_CALENDAR = 'calendar';

/** Default when opening the Bookings tab. */
export const BOOKINGS_DEFAULT_VIEW_MODE = BOOKINGS_VIEW_LIST;

/** @typedef {'day' | 'week' | 'month'} BookingsCalendarGranularity */

/** @type {BookingsCalendarGranularity} */
export const BOOKINGS_CALENDAR_DAY = 'day';

/** @type {BookingsCalendarGranularity} */
export const BOOKINGS_CALENDAR_WEEK = 'week';

/** @type {BookingsCalendarGranularity} */
export const BOOKINGS_CALENDAR_MONTH = 'month';

export const BOOKINGS_CALENDAR_GRANULARITY_OPTIONS = [
  { id: BOOKINGS_CALENDAR_DAY, labelKey: 'bookings.calendarDay' },
  { id: BOOKINGS_CALENDAR_WEEK, labelKey: 'bookings.calendarWeek' },
  { id: BOOKINGS_CALENDAR_MONTH, labelKey: 'bookings.calendarMonth' },
];

/** Default calendar tab when opening Bookings (day timeline). */
export const BOOKINGS_DEFAULT_CALENDAR_GRANULARITY = BOOKINGS_CALENDAR_DAY;
