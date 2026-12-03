import { supabase } from '../../../lib/supabase';

export const REVIEW_OWNER_LIST_COLUMNS =
  'id, author_display_name, rating, body, created_at, owner_reply_body, owner_replied_at, is_hidden';

const REVIEWS_LIST_LIMIT = 100;

/**
 * Public booking-link profile — visible reviews only (`is_hidden = false`).
 *
 * @param {string} businessId
 */
export async function fetchPublicReviewsForBusiness(businessId) {
  const { data, error } = await supabase
    .from('reviews')
    .select(REVIEW_OWNER_LIST_COLUMNS)
    .eq('business_id', businessId)
    .eq('is_hidden', false)
    .order('created_at', { ascending: false })
    .limit(REVIEWS_LIST_LIMIT);

  return { data, error };
}
