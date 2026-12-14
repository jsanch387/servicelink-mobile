import { useMemo } from 'react';
import { useAuth } from '../../auth';
import { useShopAccess } from '../../shop';
import { resolveBookingListScope } from '../utils/bookingListScope';

/**
 * Assignee filter for list, calendar, and home. Waits until a hire's role is
 * known so a coordinator does not briefly load only their own jobs.
 *
 * @param {boolean} [assignedToMe] whole-board users only; ignored without `bookings.readAll`
 */
export function useBookingListScope(assignedToMe = false) {
  const { user } = useAuth();
  const access = useShopAccess();
  const scopeReady = !access.isShopLoading && (!access.isMember || access.membershipReady);

  return useMemo(() => {
    const scope = resolveBookingListScope({
      canReadAllBookings: scopeReady && access.canReadAllBookings,
      assignedToMe,
      userId: user?.id,
    });
    return {
      ...scope,
      scopeReady,
      canQuery: scopeReady && (Boolean(access.canReadAllBookings) || Boolean(scope.assignedUserId)),
      canReadAllBookings: Boolean(access.canReadAllBookings),
      canAssignBookings: Boolean(access.canAssignBookings),
    };
  }, [access.canAssignBookings, access.canReadAllBookings, assignedToMe, scopeReady, user?.id]);
}
