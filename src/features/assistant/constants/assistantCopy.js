/** Intro when the server returns no due customers. */
export const ASSISTANT_INTRO_NONE = 'Nothing needs your attention.';

/** Shown under the empty title when both due lists are empty. */
export const ASSISTANT_EMPTY_DETAIL = 'Reviews and check-ins will show up here.';

/** Intro when only one summary card has people. */
export const ASSISTANT_INTRO_ONE = 'One thing needs your attention.';

/** Intro when both summary cards have people. */
export const ASSISTANT_INTRO_TWO = 'Two things need your attention.';

export const ASSISTANT_ASK_LABEL = 'Ask about your business';

export const ASSISTANT_CHAT_TITLE = 'Ask anything';

export const ASSISTANT_CHAT_SUBTITLE =
  'Ask about money, schedule, customers, follow-ups, or your menu.';

export const ASSISTANT_CHAT_SUGGESTIONS = 'Suggestions';

export const ASSISTANT_CHAT_THINKING = 'Thinking…';

export const ASSISTANT_CHAT_PRO_TITLE = 'Assistant is part of Pro';

export const ASSISTANT_CHAT_PRO_MESSAGE =
  'Sign in on the web to upgrade and ask questions about your business.';

export const ASSISTANT_CHAT_LIMIT_MESSAGE = "You've used all Ask questions for this month.";

export const ASSISTANT_WELCOME_TITLE = 'Welcome to Assistant';

/** First-run steps. Copy matches the web welcome modal. */
export const ASSISTANT_WELCOME_STEPS = [
  {
    id: 'hello',
    title: 'Hello, I’m your assistant',
    body: 'I’m here to help you grow your business, one customer at a time. Nothing sends without your say-so.',
  },
  {
    id: 'help',
    title: 'Here’s how I can help',
    bullets: [
      {
        icon: 'star-outline',
        label: 'Request reviews from customers who haven’t left one',
      },
      {
        icon: 'repeat-outline',
        label: 'Rebook customers who haven’t booked in over 90 days',
      },
      {
        icon: 'chatbubble-outline',
        label: 'More ways to follow up, coming soon',
      },
    ],
  },
  {
    id: 'ask',
    title: 'Ask me about your business',
    body: 'I can help you understand your data, revenue, customers, schedule, and your menu whenever you need a quick answer.',
  },
];

export const ASSISTANT_SEND_PRO_TITLE = 'Assistant is part of Pro';

export const ASSISTANT_SEND_PRO_MESSAGE = 'Sign in on the web to upgrade and send these texts.';

export const ASSISTANT_CHAT_PROMPTS = [
  'How much did I make last month?',
  "What's on my schedule today?",
  'Who should I follow up with?',
  'How can I improve my service menu?',
];

export const ASSISTANT_REVIEW_DETAIL = "haven't left a review";

export const ASSISTANT_REVIEW_ACTION = 'Send a message';

export const ASSISTANT_REBOOK_DETAIL = 'last booked 90+ days ago';

export const ASSISTANT_REBOOK_ACTION = 'Try to rebook';
