/** @type {const} */
export const BOOKINGS_QUERY_ROOT = ['bookings'];

/**
 * @param {string | undefined} businessId
 * @param {string} filter - `upcoming` | `past` | `cancelled`
 * @param {string} [scopeKey] `all` or `mine:<user id>`
 */
export function bookingsListQueryKey(businessId, filter, scopeKey = 'all') {
  return [...BOOKINGS_QUERY_ROOT, 'list', filter, businessId ?? 'none', scopeKey];
}

/**
 * @param {string | undefined} businessId
 * @param {string} startYyyyMmDd
 * @param {string} endYyyyMmDd
 * @param {string} [scopeKey] `all` or `mine:<user id>`
 */
export function bookingsCalendarCountsQueryKey(
  businessId,
  startYyyyMmDd,
  endYyyyMmDd,
  scopeKey = 'all',
) {
  return [
    ...BOOKINGS_QUERY_ROOT,
    'calendarCounts',
    businessId ?? 'none',
    startYyyyMmDd,
    endYyyyMmDd,
    scopeKey,
  ];
}

/**
 * @param {string | undefined} businessId
 * @param {string} yyyyMmDd
 * @param {string} [scopeKey] `all` or `mine:<user id>`
 */
export function bookingsPlannerDayQueryKey(businessId, yyyyMmDd, scopeKey = 'all') {
  return [...BOOKINGS_QUERY_ROOT, 'plannerDay', businessId ?? 'none', yyyyMmDd, scopeKey];
}

/**
 * @param {string | undefined} bookingId
 */
export function bookingsDetailsQueryKey(bookingId) {
  return [...BOOKINGS_QUERY_ROOT, 'details', bookingId ?? 'none'];
}

/**
 * @param {string | undefined} bookingId
 */
export function bookingsActivityQueryKey(bookingId) {
  return [...BOOKINGS_QUERY_ROOT, 'activity', bookingId ?? 'none'];
}

/**
 * @param {string | undefined} businessId
 */
export function bookingsFreeTierCountQueryKey(businessId) {
  return [...BOOKINGS_QUERY_ROOT, 'freeTierCount', businessId ?? 'none'];
}

/**
 * @param {string | undefined} userId
 */
export function bookingAssigneesQueryKey(userId) {
  return [...BOOKINGS_QUERY_ROOT, 'assignees', userId ?? 'none'];
}
