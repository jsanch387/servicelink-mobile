import {
  ASSISTANT_INTRO_NONE,
  ASSISTANT_INTRO_ONE,
  ASSISTANT_INTRO_TWO,
  ASSISTANT_REBOOK_ACTION,
  ASSISTANT_REBOOK_DETAIL,
  ASSISTANT_REVIEW_ACTION,
  ASSISTANT_REVIEW_DETAIL,
} from '../constants/assistantCopy';

/**
 * @param {number} count
 * @param {string} singular
 * @param {string} plural
 */
function countHeadline(count, singular, plural) {
  const noun = count === 1 ? singular : plural;
  return `${count} ${noun}`;
}

/**
 * @param {number} cardCount
 */
function introForCardCount(cardCount) {
  if (cardCount <= 0) return ASSISTANT_INTRO_NONE;
  if (cardCount === 1) return ASSISTANT_INTRO_ONE;
  return ASSISTANT_INTRO_TWO;
}

/**
 * Home cards from the server payload. Counts come from the lists. Eligibility stays on the server.
 *
 * @param {{ reviews?: object[]; checkIns?: object[] } | null | undefined} today
 */
export function presentAssistantToday(today) {
  const reviewCount = Array.isArray(today?.reviews) ? today.reviews.length : 0;
  const checkInCount = Array.isArray(today?.checkIns) ? today.checkIns.length : 0;

  /** @type {Array<{ id: string; icon: string; headline: string; detail: string; action: string }>} */
  const actions = [];
  if (reviewCount > 0) {
    actions.push({
      id: 'ask-reviews',
      icon: 'star-outline',
      headline: countHeadline(reviewCount, 'customer', 'customers'),
      detail: ASSISTANT_REVIEW_DETAIL,
      action: ASSISTANT_REVIEW_ACTION,
    });
  }
  if (checkInCount > 0) {
    actions.push({
      id: 'rebook',
      icon: 'calendar-outline',
      headline: countHeadline(checkInCount, 'customer', 'customers'),
      detail: ASSISTANT_REBOOK_DETAIL,
      action: ASSISTANT_REBOOK_ACTION,
    });
  }

  return {
    intro: introForCardCount(actions.length),
    actions,
  };
}
