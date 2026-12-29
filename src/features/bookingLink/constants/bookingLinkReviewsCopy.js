import { i18n } from '../../../i18n';

/** Live copy — call at read time so language changes apply. */
export function getBookingLinkReviewsCopy() {
  return {
    emptyTitle: i18n.t('reviews.noReviewsYet'),
    emptyBody: i18n.t('bookingLink.noReviewsBody'),
  };
}

export const BOOKING_LINK_REVIEWS_EMPTY_TITLE = i18n.t('reviews.noReviewsYet');
export const BOOKING_LINK_REVIEWS_EMPTY_BODY = i18n.t('bookingLink.noReviewsBody');
