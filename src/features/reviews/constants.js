import { i18n } from '../../i18n';

/** Gold fill for review stars and rating bars (readable on light and dark shells). */
export const REVIEW_STAR_COLOR = '#EAB308';

/** Stable fallback when a reviews query has no data yet (avoids `?? []` on every render). */
export const EMPTY_REVIEWS_LIST = Object.freeze([]);

export const REVIEWS_FILTER_ALL = 'all';
export const REVIEWS_FILTER_NEEDS_REPLY = 'needs_reply';
export const REVIEWS_FILTER_REPLIED = 'replied';

export function getReviewsFilterOptions() {
  return [
    { key: REVIEWS_FILTER_ALL, label: i18n.t('common.all') },
    {
      key: REVIEWS_FILTER_NEEDS_REPLY,
      label: i18n.t('reviews.needsReply', { defaultValue: 'Needs reply' }),
    },
  ];
}

export const REVIEWS_FILTER_OPTIONS = [
  { key: REVIEWS_FILTER_ALL, label: 'All' },
  { key: REVIEWS_FILTER_NEEDS_REPLY, label: 'Needs reply' },
];

export const REVIEWS_EMPTY_STATE_COPY = {
  title: 'No reviews yet',
  body: "When customers leave a review after a visit, they'll show up here.",
};

export const REVIEWS_EMPTY_SUMMARY = {
  averageRating: 0,
  totalCount: 0,
  breakdown: [
    { stars: 5, percent: 0 },
    { stars: 4, percent: 0 },
    { stars: 3, percent: 0 },
    { stars: 2, percent: 0 },
    { stars: 1, percent: 0 },
  ],
};

/** Collapsed review body length before “Show more”. */
export const REVIEW_BODY_COLLAPSED_MAX_CHARS = 160;

export const REVIEW_SHOW_MORE_LABEL = 'Show more';

export const REVIEW_SHOW_LESS_LABEL = 'Show less';

/** Max characters for a public business reply (matches web dashboard). */
export const REVIEW_REPLY_MAX_LENGTH = 1000;

/** Collapsed reply length before “Show more”. */
export const REVIEW_REPLY_COLLAPSED_MAX_CHARS = 120;

export const REVIEW_REPLY_PLACEHOLDER = 'Write a public reply…';

export const REVIEW_REPLY_BUTTON_LABEL = 'Reply';

export const REVIEW_REPLY_SUBMIT_LABEL = 'Submit';

export const REVIEW_REPLY_CANCEL_LABEL = 'Cancel';

/** @typedef {'needs_reply' | 'replied'} ReviewReplyStatus */
