/**
 * Sample drafts for the action screen. Names and copy are layout only.
 * @type {Record<string, {
 *   id: string;
 *   title: string;
 *   message: string;
 *   recipients: { id: string; name: string }[];
 * }>}
 */
export const ASSISTANT_ACTION_DRAFTS = {
  'ask-reviews': {
    id: 'ask-reviews',
    title: 'Ask for reviews',
    message: 'Hey [name], thanks again for having us. A quick review really helps us out.',
    recipients: [
      { id: 'maya', name: 'Maya Chen' },
      { id: 'jordan', name: 'Jordan Lee' },
      { id: 'sam', name: 'Sam Ortiz' },
    ],
  },
  rebook: {
    id: 'rebook',
    title: 'Try to rebook',
    message:
      "Hey [name], it's been a while since your last visit. Want to get back on the calendar?",
    recipients: [
      { id: 'avery', name: 'Avery Brooks' },
      { id: 'chris', name: 'Chris Nguyen' },
      { id: 'dana', name: 'Dana Cole' },
      { id: 'riley', name: 'Riley Shah' },
      { id: 'quinn', name: 'Quinn Park' },
    ],
  },
};

/**
 * @param {string | undefined} actionId
 */
export function getAssistantActionDraft(actionId) {
  if (!actionId) return null;
  return ASSISTANT_ACTION_DRAFTS[actionId] ?? null;
}

/**
 * @param {number} count
 */
export function assistantSendLabel(count) {
  if (count === 0) return 'Send';
  if (count === 1) return 'Send 1 text';
  return `Send ${count} texts`;
}
