import { REVIEWS_ROUTE_PARAMS } from '../../constants/reviewsRouteParams';
import { REVIEWS_SCREEN_TAB } from '../../constants/reviewsScreenTabs';
import { resolveReviewsScreenTabParam } from '../resolveReviewsScreenTabParam';

describe('resolveReviewsScreenTabParam', () => {
  it('returns the settings tab from route params', () => {
    expect(
      resolveReviewsScreenTabParam({
        [REVIEWS_ROUTE_PARAMS.SCREEN_TAB]: REVIEWS_SCREEN_TAB.SETTINGS,
      }),
    ).toBe(REVIEWS_SCREEN_TAB.SETTINGS);
  });

  it('returns the reviews tab from route params', () => {
    expect(
      resolveReviewsScreenTabParam({
        [REVIEWS_ROUTE_PARAMS.SCREEN_TAB]: REVIEWS_SCREEN_TAB.REVIEWS,
      }),
    ).toBe(REVIEWS_SCREEN_TAB.REVIEWS);
  });

  it('returns null for missing or unknown tabs', () => {
    expect(resolveReviewsScreenTabParam(undefined)).toBeNull();
    expect(resolveReviewsScreenTabParam({})).toBeNull();
    expect(resolveReviewsScreenTabParam({ [REVIEWS_ROUTE_PARAMS.SCREEN_TAB]: 'other' })).toBeNull();
  });
});
