import { useMutation, useQueryClient } from '@tanstack/react-query';
import { i18n } from '../../../i18n';
import { posthog } from '../../../lib/posthog';
import { getSession, useAuth } from '../../auth';
import { patchReviewReply } from '../api/patchReviewReply';
import { reviewsInboxQueryKey } from '../queryKeys';
import { validateReviewReply } from '../utils/reviewModel';

/**
 * Posts a public reply on a ServiceLink review through the server.
 * Google reviews are refused before the request.
 */
export function useSubmitReviewReply() {
  const { user } = useAuth();
  const userId = user?.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ reviewId, replyText }) => {
      const id = String(reviewId ?? '').trim();
      if (!id) {
        throw new Error(
          i18n.t('reviews.couldNotPostThisReply', { defaultValue: 'Could not post this reply.' }),
        );
      }

      const cached = queryClient.getQueryData(reviewsInboxQueryKey(userId));
      const existing = cached?.reviews?.find((review) => review.id === id);
      if (existing?.source === 'google') {
        throw new Error(
          i18n.t('reviews.googleRepliesUnavailable', {
            defaultValue: 'Replies are not available for Google reviews.',
          }),
        );
      }

      const validation = validateReviewReply(replyText);
      if (!validation.ok) {
        throw new Error(validation.message);
      }

      const { data } = await getSession();
      const result = await patchReviewReply(data?.session?.access_token, id, validation.value);
      if (!result.ok) throw new Error(result.userMessage);
      return result.review;
    },
    onSuccess: (updatedReview) => {
      posthog?.capture('review_reply_submitted');
      queryClient.setQueryData(reviewsInboxQueryKey(userId), (current) => {
        if (!current || !Array.isArray(current.reviews)) return current;
        return {
          ...current,
          reviews: current.reviews.map((review) =>
            review.id === updatedReview.id ? updatedReview : review,
          ),
        };
      });
    },
  });
}
