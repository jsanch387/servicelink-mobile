/** Static layout copy for the Assistant home. Not live data. */
export const ASSISTANT_INTRO = 'Two things need your attention.';

export const ASSISTANT_ASK_LABEL = 'Ask about your business';

export const ASSISTANT_CHAT_EMPTY = 'Ask about bookings, customers, or what to do next.';

/**
 * Ready actions. The headline is the count, the detail is why it matters.
 * Layout copy only.
 */
export const ASSISTANT_ACTIONS = [
  {
    id: 'ask-reviews',
    icon: 'star-outline',
    headline: '3 people',
    detail: "haven't left a review",
    action: 'Send a message',
  },
  {
    id: 'rebook',
    icon: 'calendar-outline',
    headline: '5 customers',
    detail: 'last booked 90+ days ago',
    action: 'Try to rebook',
  },
];
