import {
  getAssistantCopy,
  getAssistantPrepareCopy,
  getAssistantSendCountLabel,
} from '../constants/assistantCopy';

export const ASSISTANT_REVIEW_LINK = '[review link]';

/**
 * One polite text for every customer. The owner does not edit it.
 *
 * @param {{
 *   subject?: string;
 *   businessName?: string | null;
 *   bookingUrl?: string | null;
 * }} args
 */
export function assistantCustomerMessage({ subject, businessName, bookingUrl }) {
  const name = String(businessName ?? '').trim();
  const from = name ? `Hi, this is ${name}.` : 'Hi.';
  if (subject === 'review_followup') {
    return `${from} Thank you for trusting us. If you have a moment, a review would mean a lot to us: ${ASSISTANT_REVIEW_LINK}`;
  }
  if (subject === 'rebook_checkin') {
    const link = String(bookingUrl ?? '').trim();
    const book = link ? ` You can book here whenever you'd like: ${link}` : '';
    return `${from} Hope you've been well. We'd love to see you again.${book}`;
  }
  return '';
}

/**
 * @param {number} count
 */
export function assistantSendLabel(count) {
  const copy = getAssistantCopy();
  if (count === 0) return copy.send;
  if (count === 1) return copy.sendOneText;
  return getAssistantSendCountLabel(count);
}

/** Frozen English at load. Call `getAssistantPrepareCopy()` in render. */
export const ASSISTANT_PREPARE_COPY = getAssistantPrepareCopy();

/**
 * @param {string | undefined} actionId
 * @returns {'review_followup' | 'rebook_checkin' | null}
 */
export function assistantSubjectForAction(actionId) {
  if (actionId === 'ask-reviews') return 'review_followup';
  if (actionId === 'rebook') return 'rebook_checkin';
  return null;
}

/**
 * @param {object | null | undefined} row
 */
function presentPerson(row) {
  const id = String(row?.id ?? '').trim();
  if (!id) return null;
  const name =
    String(row?.name ?? row?.firstName ?? '').trim() || getAssistantCopy().customerFallback;
  return {
    id,
    customerId: row?.customerId ?? null,
    bookingId: row?.bookingId ?? null,
    subject: row?.subject ?? null,
    name,
    visitDate: String(row?.visitDate ?? '').trim(),
    body: String(row?.body ?? ''),
  };
}

/**
 * @param {{ reviews?: object[]; checkIns?: object[] } | null | undefined} today
 * @param {string | undefined} subject
 */
export function peopleForAssistantSubject(today, subject) {
  const source = subject === 'review_followup' ? today?.reviews : today?.checkIns;
  if (subject !== 'review_followup' && subject !== 'rebook_checkin') return [];
  if (!Array.isArray(source)) return [];
  return source.map(presentPerson).filter(Boolean);
}
