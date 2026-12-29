import { i18n } from '../../../i18n';

/** Top-level Reviews screen tabs. */
export const REVIEWS_SCREEN_TAB = Object.freeze({
  REVIEWS: 'reviews',
  SETTINGS: 'settings',
});

export function getReviewsScreenTabOptions() {
  return [
    { id: REVIEWS_SCREEN_TAB.REVIEWS, label: i18n.t('nav.reviews') },
    {
      id: REVIEWS_SCREEN_TAB.SETTINGS,
      label: i18n.t('reviews.settings', { defaultValue: 'Settings' }),
    },
  ];
}

export const REVIEWS_SCREEN_TAB_OPTIONS = Object.freeze([
  { id: REVIEWS_SCREEN_TAB.REVIEWS, label: 'Reviews' },
  { id: REVIEWS_SCREEN_TAB.SETTINGS, label: 'Settings' },
]);
