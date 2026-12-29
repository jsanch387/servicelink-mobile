import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { i18n } from '../../../i18n';
import { getSession, useAuth } from '../../auth';
import { fetchBusinessProfileForUser } from '../../home/api/homeDashboard';
import { homeBusinessProfileQueryKey } from '../../home/queryKeys';
import { fetchOwnerReviewPage } from '../api/fetchOwnerReviewFeed';
import { EMPTY_REVIEWS_LIST, REVIEWS_EMPTY_SUMMARY } from '../constants';
import { REVIEWS_QUERY_ROOT, reviewsInboxQueryKey } from '../queryKeys';
import { mapDashboardReviewToModel } from '../utils/reviewModel';

export function useReviewsInbox() {
  const { user } = useAuth();
  const userId = user?.id;
  const queryClient = useQueryClient();

  useFocusEffect(
    useCallback(() => {
      void queryClient.refetchQueries({
        queryKey: REVIEWS_QUERY_ROOT,
        type: 'active',
        stale: true,
      });
    }, [queryClient]),
  );

  const businessQ = useQuery({
    queryKey: homeBusinessProfileQueryKey(userId),
    queryFn: async () => {
      const { data, error } = await fetchBusinessProfileForUser(userId);
      if (error) {
        throw new Error(
          error.message ??
            i18n.t('reviews.couldNotLoadBusiness', { defaultValue: 'Could not load business' }),
        );
      }
      return data;
    },
    enabled: Boolean(userId),
    staleTime: 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  const business = businessQ.data ?? null;
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(/** @type {string | null} */ (null));

  const listQ = useQuery({
    queryKey: reviewsInboxQueryKey(userId),
    queryFn: async () => {
      const { data: sessionData } = await getSession();
      const feed = await fetchOwnerReviewPage(sessionData?.session?.access_token, 0);
      if (!feed.ok) {
        throw new Error(feed.userMessage);
      }
      return {
        reviews: feed.reviews.map(mapDashboardReviewToModel),
        summary: feed.summary,
        hasMore: feed.hasMore,
      };
    },
    enabled: Boolean(userId),
    staleTime: 45 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  const reviews = listQ.data?.reviews ?? EMPTY_REVIEWS_LIST;
  const summary = listQ.data?.summary ?? REVIEWS_EMPTY_SUMMARY;
  const hasMore = listQ.data?.hasMore === true;

  const loadMore = useCallback(async () => {
    const current = queryClient.getQueryData(reviewsInboxQueryKey(userId));
    if (!current?.hasMore || isLoadingMore || !userId) return;

    setLoadMoreError(null);
    setIsLoadingMore(true);
    try {
      const { data: sessionData } = await getSession();
      const page = await fetchOwnerReviewPage(
        sessionData?.session?.access_token,
        current.reviews.length,
      );
      if (!page.ok) {
        setLoadMoreError(page.userMessage);
        return;
      }
      const seen = new Set(current.reviews.map((review) => review.id));
      const nextReviews = page.reviews
        .map(mapDashboardReviewToModel)
        .filter((review) => !seen.has(review.id));
      queryClient.setQueryData(reviewsInboxQueryKey(userId), {
        reviews: [...current.reviews, ...nextReviews],
        summary: current.summary,
        hasMore: page.hasMore,
      });
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, queryClient, userId]);

  const businessError = businessQ.isError
    ? (businessQ.error?.message ??
      i18n.t('reviews.couldNotLoadBusiness', { defaultValue: 'Could not load business' }))
    : null;
  const listError = listQ.isError
    ? (listQ.error?.message ??
      i18n.t('reviews.couldNotLoadReviews', { defaultValue: 'Could not load reviews' }))
    : null;

  const refetch = useCallback(async () => {
    await queryClient.refetchQueries({ queryKey: REVIEWS_QUERY_ROOT });
    if (userId) {
      await queryClient.refetchQueries({
        queryKey: homeBusinessProfileQueryKey(userId),
      });
    }
  }, [queryClient, userId]);

  return {
    business,
    businessError,
    listError,
    loadMoreError,
    reviews,
    summary,
    hasMore,
    isLoading: Boolean(userId) && listQ.isPending,
    isLoadingMore,
    isFetching: businessQ.isFetching || listQ.isFetching,
    loadMore,
    refetch,
  };
}
