import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { useAuth } from '../../auth';
import { homeBusinessProfileQueryKey } from '../../home/queryKeys';
import { shopProfileQueryOptions } from '../../shop/shopProfileQueryOptions';
import { stampBookingsWithAssigneeQuery } from '../assignee/utils/attachAssigneeDisplayToBookings';
import { fetchBookingsForPlannerDay } from '../api/bookings';
import { useBookingListScope } from './useBookingListScope';
import { bookingListScopeKey } from '../utils/bookingListScope';
import { BOOKINGS_QUERY_ROOT, bookingsPlannerDayQueryKey } from '../queryKeys';
import { i18n } from '../../../i18n';

/**
 * @param {string | null | undefined} yyyyMmDd - `YYYY-MM-DD`, or null when planner is inactive
 * @param {{ assignedToMe?: boolean }} [options]
 */
export function useBookingsPlannerDay(yyyyMmDd, options = {}) {
  const { user, session } = useAuth();
  const userId = user?.id;
  const accessToken = session?.access_token;
  const queryClient = useQueryClient();
  const dateKey = yyyyMmDd == null || yyyyMmDd === '' ? '' : String(yyyyMmDd);
  const scope = useBookingListScope(options.assignedToMe === true);
  const scopeKey = bookingListScopeKey(scope);

  useFocusEffect(
    useCallback(() => {
      void queryClient.refetchQueries({
        queryKey: BOOKINGS_QUERY_ROOT,
        type: 'active',
        stale: true,
      });
    }, [queryClient]),
  );

  const businessQ = useQuery(shopProfileQueryOptions(userId));

  const business = businessQ.data ?? null;
  const businessId = business?.id;
  const hasBusinessRow = Boolean(businessId);

  const dayQueryEnabled = hasBusinessRow && scope.canQuery && Boolean(dateKey);

  const dayQ = useQuery({
    queryKey: bookingsPlannerDayQueryKey(businessId, dateKey, scopeKey),
    queryFn: async () => {
      const { data, error } = await fetchBookingsForPlannerDay(businessId, dateKey, {
        assignedUserId: scope.assignedUserId,
        includeUnassigned: scope.includeUnassigned,
      });
      if (error) {
        throw new Error(error.message ?? i18n.t('common.couldNotLoadDay'));
      }
      return stampBookingsWithAssigneeQuery(queryClient, {
        accessToken,
        userId,
        loadRoster: scope.canReadAllBookings || scope.canAssignBookings,
        rows: data ?? [],
      });
    },
    enabled: dayQueryEnabled,
    staleTime: 45 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  const businessError = businessQ.isError
    ? (businessQ.error?.message ?? i18n.t('common.couldNotLoadBusiness'))
    : null;
  const dayError = dayQ.isError ? (dayQ.error?.message ?? i18n.t('common.couldNotLoadDay')) : null;

  const isDayPending = dayQueryEnabled && dayQ.isPending;
  const scopePending = Boolean(userId) && Boolean(dateKey) && !scope.scopeReady;
  const isLoading =
    scopePending ||
    (Boolean(userId) && (businessQ.isPending || (businessQ.isFetching && !hasBusinessRow))) ||
    isDayPending;

  const refetch = useCallback(async () => {
    await queryClient.refetchQueries({ queryKey: BOOKINGS_QUERY_ROOT });
    if (userId) {
      await queryClient.refetchQueries({ queryKey: homeBusinessProfileQueryKey(userId) });
    }
  }, [queryClient, userId]);

  return {
    business,
    businessError,
    dayError,
    bookings: dayQ.data ?? [],
    isLoading,
    isDayPending,
    isFetching: businessQ.isFetching || dayQ.isFetching,
    refetch,
  };
}
