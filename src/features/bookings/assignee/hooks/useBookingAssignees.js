import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useAuth } from '../../../auth';
import { useShopAccess } from '../../../shop';
import { bookingAssigneesQueryKey } from '../../queryKeys';
import { fetchBookingAssignees } from '../api/fetchBookingAssignees';
import {
  buildAssignablePickerOptions,
  canShowAssigneeControl,
  resolveAssigneeLabel,
} from '../utils/mapBookingAssignees';

export function useBookingAssignees() {
  const { user, session } = useAuth();
  const { canAssignBookings, canReadAllBookings } = useShopAccess();
  const userId = user?.id;
  const accessToken = session?.access_token;
  const canLoadRoster = Boolean(canAssignBookings || canReadAllBookings);

  const query = useQuery({
    queryKey: bookingAssigneesQueryKey(userId),
    queryFn: async () => {
      const result = await fetchBookingAssignees(accessToken, {
        userId,
        viewer: {
          userId,
          email: user?.email ?? '',
        },
      });
      return result.assignees ?? [];
    },
    enabled: Boolean(userId && accessToken && canLoadRoster),
    staleTime: 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  return useMemo(() => {
    const assignees = query.data ?? [];
    const hasTeam = canShowAssigneeControl(assignees);
    return {
      assignees,
      canAssign: hasTeam,
      hasActiveHire: hasTeam,
      pickerOptions: buildAssignablePickerOptions(assignees),
      labelFor: (assignedUserId) => resolveAssigneeLabel(assignedUserId, assignees),
      isLoading: query.isLoading,
    };
  }, [query.data, query.isLoading]);
}
