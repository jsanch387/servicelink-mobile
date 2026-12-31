import { REVIEWS_ROUTE_PARAMS } from '../constants/reviewsRouteParams';
import { REVIEWS_SCREEN_TAB } from '../constants/reviewsScreenTabs';

const VALID_SCREEN_TABS = new Set(Object.values(REVIEWS_SCREEN_TAB));

/**
 * Reads a Reviews screen tab from navigation params.
 * @param {Record<string, unknown> | null | undefined} params
 * @returns {string | null}
 */
export function resolveReviewsScreenTabParam(params) {
  const tab = params?.[REVIEWS_ROUTE_PARAMS.SCREEN_TAB];
  if (typeof tab === 'string' && VALID_SCREEN_TABS.has(tab)) {
    return tab;
  }
  return null;
}
