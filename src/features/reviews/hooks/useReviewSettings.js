import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { i18n } from '../../../i18n';
import { getSession } from '../../auth';
import { fetchReviewSettings } from '../api/fetchReviewSettings';
import { patchReviewSettings } from '../api/patchReviewSettings';
import { reviewsSettingsQueryKey } from '../queryKeys';

/**
 * Review request destination for the signed-in shop.
 * Saving uses PATCH /api/reviews/settings and does not send a business id.
 *
 * @param {string | null | undefined} userId
 */
export function useReviewSettings(userId) {
  const queryClient = useQueryClient();
  const queryKey = reviewsSettingsQueryKey(userId);

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const { data } = await getSession();
      const result = await fetchReviewSettings(data?.session?.access_token);
      if (!result.ok) throw result.error;
      return result.settings;
    },
    enabled: Boolean(userId),
    staleTime: 45 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  const saveMutation = useMutation({
    mutationFn: async (destination) => {
      const { data } = await getSession();
      const result = await patchReviewSettings(data?.session?.access_token, destination);
      if (!result.ok) throw new Error(result.userMessage);
      return result.settings;
    },
    onMutate: async (destination) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, { reviewRequestDestination: destination });
      return { previous };
    },
    onError: (_error, _destination, context) => {
      if (context) queryClient.setQueryData(queryKey, context.previous);
    },
    onSuccess: (settings) => {
      queryClient.setQueryData(queryKey, settings);
    },
  });

  return {
    destination: query.data?.reviewRequestDestination ?? null,
    isLoading: Boolean(userId) && query.isPending,
    error: query.isError
      ? (query.error?.message ??
        i18n.t('reviews.couldNotLoadSettings', {
          defaultValue: 'Could not load review settings.',
        }))
      : null,
    isSaving: saveMutation.isPending,
    saveError: saveMutation.isError
      ? (saveMutation.error?.message ??
        i18n.t('reviews.couldNotSaveSettings', {
          defaultValue: 'Could not save review settings.',
        }))
      : null,
    saveDestination: saveMutation.mutateAsync,
  };
}
