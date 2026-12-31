import { REVIEWS_SCREEN_TAB } from './reviewsScreenTabs';

/** Route params for {@link ../screens/ReviewsScreen}. */
export const REVIEWS_ROUTE_PARAMS = {
  SCREEN_TAB: 'screenTab',
};

/** Deep link from feature announcements → Reviews Settings tab. */
export const REVIEWS_ANNOUNCEMENT_SETTINGS_PARAMS = {
  [REVIEWS_ROUTE_PARAMS.SCREEN_TAB]: REVIEWS_SCREEN_TAB.SETTINGS,
};
