import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { useAuth } from '../../auth';
import { shopProfileQueryOptions } from '../../shop/shopProfileQueryOptions';
import { useBookingListScope } from '../../bookings/hooks/useBookingListScope';
import { bookingListScopeKey } from '../../bookings/utils/bookingListScope';
import { fetchConfirmedBookingsFromToday, pickHomeSpotlight } from '../api/homeDashboard';
import {
  HOME_QUERY_KEY,
  homeBookingsUpcomingQueryKey,
  homeBookingsTodayQueryKey,
} from '../queryKeys';
import {
  formatInProgressSubtitle,
  formatNextUpWhenLine,
  filterBookingsToCalendarDay,
  localYyyyMmDd,
  parseBookingStartLocalMs,
} from '../utils/bookingStart';
import { fetchBookingsForTodayTimeline } from '../api/restOfToday';
import { mapBookingsToRestOfTodayItems } from '../utils/restOfToday';
import { computeTodaysEarnings } from '../utils/todaysEarnings';
import { i18n } from '../../../i18n';

export function useHomeDashboard() {
  const { user } = useAuth();
  const userId = user?.id;
  const queryClient = useQueryClient();

  useFocusEffect(
    useCallback(() => {
      void queryClient.refetchQueries({
        queryKey: HOME_QUERY_KEY,
        type: 'active',
        stale: true,
      });
    }, [queryClient]),
  );

  const businessQ = useQuery(shopProfileQueryOptions(userId));

  const business = businessQ.data ?? null;
  const businessId = business?.id;
  const hasBusinessRow = Boolean(businessId);
  const scope = useBookingListScope(false);
  const scopeKey = bookingListScopeKey(scope);
  const homeQueryEnabled = hasBusinessRow && scope.canQuery;

  const bookingsQ = useQuery({
    queryKey: homeBookingsUpcomingQueryKey(businessId, scopeKey),
    queryFn: async () => {
      const { data: rows, error } = await fetchConfirmedBookingsFromToday(businessId, {
        assignedUserId: scope.assignedUserId,
        includeUnassigned: scope.includeUnassigned,
      });
      if (error) {
        throw new Error(error.message ?? i18n.t('common.couldNotLoadBookings'));
      }
      const nowMs = Date.now();
      const pick = pickHomeSpotlight(rows ?? [], nowMs);
      const spotlight = pick.spotlight;
      let nextSubtitle = '';
      if (spotlight) {
        const startMs = parseBookingStartLocalMs(spotlight.scheduled_date, spotlight.start_time);
        nextSubtitle =
          pick.spotlightMode === 'in_progress'
            ? formatInProgressSubtitle(startMs)
            : formatNextUpWhenLine(startMs, nowMs);
      }
      return {
        next: spotlight,
        upcomingCount: pick.upcomingCount,
        nextSubtitle,
        spotlightMode: pick.spotlightMode,
      };
    },
    enabled: homeQueryEnabled,
    staleTime: 45 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  const todayBookingsQ = useQuery({
    queryKey: homeBookingsTodayQueryKey(businessId, localYyyyMmDd(), scopeKey),
    queryFn: async ({ queryKey }) => {
      const calendarDay = queryKey.at(-1);
      if (typeof calendarDay !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(calendarDay)) {
        throw new Error('Home today bookings query key missing YYYY-MM-DD');
      }
      const { data: rows, error } = await fetchBookingsForTodayTimeline(businessId, calendarDay, {
        assignedUserId: scope.assignedUserId,
        includeUnassigned: scope.includeUnassigned,
      });
      if (error) {
        throw new Error(error.message ?? i18n.t('common.couldNotLoadTodayBookings'));
      }
      const filtered = filterBookingsToCalendarDay(rows, calendarDay);
      return {
        timelineItems: mapBookingsToRestOfTodayItems(filtered),
        earnings: computeTodaysEarnings(filtered),
      };
    },
    enabled: homeQueryEnabled,
    staleTime: 45 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  const businessError = businessQ.isError
    ? (businessQ.error?.message ?? i18n.t('common.couldNotLoadBusiness'))
    : null;
  const bookingsError = bookingsQ.isError
    ? (bookingsQ.error?.message ?? i18n.t('common.couldNotLoadBookings'))
    : null;
  const todayBookingsError = todayBookingsQ.isError
    ? (todayBookingsQ.error?.message ?? i18n.t('common.couldNotLoadTodayBookings'))
    : null;

  const nextBooking = bookingsQ.data?.next ?? null;
  const upcomingCount = bookingsQ.data?.upcomingCount ?? 0;
  const nextSubtitle = bookingsQ.data?.nextSubtitle ?? '';
  const spotlightMode = bookingsQ.data?.spotlightMode ?? 'none';
  const todayTimelineItems = todayBookingsQ.data?.timelineItems ?? [];
  const todaysEarnings = todayBookingsQ.data?.earnings ?? {
    jobCount: 0,
    potentialCents: 0,
    collectedCents: 0,
    remainingCents: 0,
  };

  const isPendingBusiness =
    Boolean(userId) && (businessQ.isPending || (businessQ.isFetching && !hasBusinessRow));
  const isPendingBookings = homeQueryEnabled && bookingsQ.isPending;
  const isPendingTodayBookings = homeQueryEnabled && todayBookingsQ.isPending;
  const scopePending = Boolean(userId) && !scope.scopeReady;
  const isLoading = isPendingBusiness || scopePending || isPendingBookings;
  const isFetching = businessQ.isFetching || bookingsQ.isFetching || todayBookingsQ.isFetching;

  const refetch = useCallback(() => {
    return queryClient.refetchQueries({ queryKey: HOME_QUERY_KEY });
  }, [queryClient]);

  return {
    business,
    businessError,
    bookingsError,
    todayBookingsError,
    nextBooking,
    upcomingCount,
    nextSubtitle,
    spotlightMode,
    todayTimelineItems,
    todaysEarnings,
    isPendingBusiness,
    isPendingBookings,
    isPendingTodayBookings,
    isLoading,
    isFetching,
    refetch,
  };
}
