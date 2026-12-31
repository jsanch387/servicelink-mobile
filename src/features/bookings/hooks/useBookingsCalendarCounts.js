import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo } from 'react';
import { useAuth } from '../../auth';
import { homeBusinessProfileQueryKey } from '../../home/queryKeys';
import { shopProfileQueryOptions } from '../../shop/shopProfileQueryOptions';
import { fetchBookingsCountsForCalendarRange } from '../api/bookings';
import { useBookingListScope } from './useBookingListScope';
import { bookingListScopeKey } from '../utils/bookingListScope';
import { BOOKINGS_QUERY_ROOT, bookingsCalendarCountsQueryKey } from '../queryKeys';
import { bookingCountsFromScheduledRows } from '../utils/calendarBookingsIndex';
import { shouldRetryBookingsQuery } from '../utils/queryRetryPolicy';
import { i18n } from '../../../i18n';

/**
 * Lightweight per-day counts for month/week calendar markers (not full booking rows).
 */
export function useBookingsCalendarCounts({
  rangeStart,
  rangeEnd,
  enabled = true,
  assignedToMe = false,
}) {
  const { user } = useAuth();
  const userId = user?.id;
  const queryClient = useQueryClient();
  const startKey = rangeStart == null || rangeStart === '' ? '' : String(rangeStart);
  const endKey = rangeEnd == null || rangeEnd === '' ? '' : String(rangeEnd);
  const rangeReady = Boolean(startKey && endKey);
  const scope = useBookingListScope(assignedToMe);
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

  const businessQ = useQuery({
    ...shopProfileQueryOptions(userId),
    retry: shouldRetryBookingsQuery,
    retryDelay: 400,
  });

  const business = businessQ.data ?? null;
  const businessId = business?.id;
  const hasBusinessRow = Boolean(businessId);

  const countsQueryEnabled = enabled && hasBusinessRow && rangeReady && scope.canQuery;

  const countsQ = useQuery({
    queryKey: bookingsCalendarCountsQueryKey(businessId, startKey, endKey, scopeKey),
    queryFn: async () => {
      const { data, error } = await fetchBookingsCountsForCalendarRange(
        businessId,
        startKey,
        endKey,
        {
          assignedUserId: scope.assignedUserId,
          includeUnassigned: scope.includeUnassigned,
        },
      );
      if (error) {
        throw new Error(error.message ?? i18n.t('common.couldNotLoadCalendar'));
      }
      return data ?? [];
    },
    enabled: countsQueryEnabled,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    retry: shouldRetryBookingsQuery,
    retryDelay: 400,
  });

  const bookingCountByDateKey = useMemo(
    () => bookingCountsFromScheduledRows(countsQ.data),
    [countsQ.data],
  );

  const businessError = businessQ.isError
    ? (businessQ.error?.message ?? i18n.t('common.couldNotLoadBusiness'))
    : null;
  const countsError = countsQ.isError
    ? (countsQ.error?.message ?? i18n.t('common.couldNotLoadCalendar'))
    : null;

  const scopePending = Boolean(userId) && enabled && rangeReady && !scope.scopeReady;
  const isLoading =
    scopePending ||
    (Boolean(userId) && (businessQ.isPending || (businessQ.isFetching && !hasBusinessRow))) ||
    (countsQueryEnabled && countsQ.isPending);

  const refetch = useCallback(async () => {
    await queryClient.refetchQueries({ queryKey: BOOKINGS_QUERY_ROOT });
    if (userId) {
      await queryClient.refetchQueries({ queryKey: homeBusinessProfileQueryKey(userId) });
    }
  }, [queryClient, userId]);

  return {
    business,
    businessError,
    countsError,
    bookingCountByDateKey,
    isLoading,
    isFetching: businessQ.isFetching || countsQ.isFetching,
    refetch,
  };
}
