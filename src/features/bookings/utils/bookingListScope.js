/**
 * Who a bookings list, calendar, or home upcoming block includes.
 *
 * A login without `bookings.readAll` (a Member) only sees rows assigned to
 * them. Unassigned jobs stay hidden. `bookings.readAll` is the whole board
 * unless Assigned to me is on.
 *
 * @param {{
 *   canReadAllBookings?: boolean;
 *   assignedToMe?: boolean;
 *   userId?: string | null;
 * }} input
 * @returns {{ assignedUserId: string | null; includeUnassigned: boolean }}
 */
export function resolveBookingListScope({
  canReadAllBookings = false,
  assignedToMe = false,
  userId,
} = {}) {
  const id = typeof userId === 'string' ? userId.trim() : '';
  if (!canReadAllBookings) {
    return { assignedUserId: id || null, includeUnassigned: false };
  }
  if (assignedToMe && id) {
    return { assignedUserId: id, includeUnassigned: false };
  }
  return { assignedUserId: null, includeUnassigned: false };
}

/**
 * Cache segment for a {@link resolveBookingListScope} result.
 *
 * @param {{ assignedUserId?: string | null } | null | undefined} scope
 * @returns {string}
 */
export function bookingListScopeKey(scope) {
  const id = typeof scope?.assignedUserId === 'string' ? scope.assignedUserId.trim() : '';
  return id ? `mine:${id}` : 'all';
}

/**
 * `bookings.run` on this row. A Member can run only a job assigned to them.
 * Coordinator, manager, and owner can run any job they can open.
 *
 * @param {{
 *   canRunBookings?: boolean;
 *   canReadAllBookings?: boolean;
 *   userId?: string | null;
 *   assignedUserId?: string | null;
 * }} input
 * @returns {boolean}
 */
export function canRunAssignedBooking({
  canRunBookings = false,
  canReadAllBookings = false,
  userId,
  assignedUserId,
} = {}) {
  if (!canRunBookings) return false;
  if (canReadAllBookings) return true;
  const mine = typeof userId === 'string' ? userId.trim() : '';
  const assigned = typeof assignedUserId === 'string' ? assignedUserId.trim() : '';
  return Boolean(mine && mine === assigned);
}
