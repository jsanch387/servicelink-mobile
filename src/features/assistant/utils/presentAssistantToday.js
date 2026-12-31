import { getAssistantCopy, getAssistantCustomerCountLabel } from '../constants/assistantCopy';

/**
 * @param {number} cardCount
 * @param {{ introNone: string; introOne: string; introTwo: string }} copy
 */
function introForCardCount(cardCount, copy) {
  if (cardCount <= 0) return copy.introNone;
  if (cardCount === 1) return copy.introOne;
  return copy.introTwo;
}

/**
 * Home cards from the server payload. Counts come from the lists. Eligibility stays on the server.
 *
 * @param {{ reviews?: object[]; checkIns?: object[] } | null | undefined} today
 */
export function presentAssistantToday(today) {
  const copy = getAssistantCopy();
  const reviewCount = Array.isArray(today?.reviews) ? today.reviews.length : 0;
  const checkInCount = Array.isArray(today?.checkIns) ? today.checkIns.length : 0;

  /** @type {Array<{ id: string; icon: string; headline: string; detail: string; action: string }>} */
  const actions = [];
  if (reviewCount > 0) {
    actions.push({
      id: 'ask-reviews',
      icon: 'star-outline',
      headline: getAssistantCustomerCountLabel(reviewCount),
      detail: copy.reviewDetail,
      action: copy.reviewAction,
    });
  }
  if (checkInCount > 0) {
    actions.push({
      id: 'rebook',
      icon: 'calendar-outline',
      headline: getAssistantCustomerCountLabel(checkInCount),
      detail: copy.rebookDetail,
      action: copy.rebookAction,
    });
  }

  return {
    intro: introForCardCount(actions.length, copy),
    actions,
  };
}
