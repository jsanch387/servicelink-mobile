import {
  getAssistantCopy,
  getAssistantFailMany,
  getAssistantFailNamed,
  getAssistantFailUnnamed,
  getAssistantMonthLimitMessage,
  getAssistantSendBatchCapMessage,
  getAssistantSentCountLabel,
} from '../constants/assistantCopy';

/** Server rejects more than this in one send. */
export const ASSISTANT_SEND_BATCH_LIMIT = 10;

/** Shown when the today payload has not included a limit yet. */
export const ASSISTANT_TEXT_MONTH_LIMIT = 30;

/**
 * How many of the due list can go out in this tap.
 * Missing usage means the server has not told us the meter yet, so the batch cap applies.
 *
 * @param {{ remaining?: number } | null | undefined} usage
 */
export function assistantSendCap(usage) {
  const remaining = usage?.remaining;
  if (remaining == null || remaining === '') return ASSISTANT_SEND_BATCH_LIMIT;
  const quota = Number(remaining);
  if (!Number.isFinite(quota)) return ASSISTANT_SEND_BATCH_LIMIT;
  return Math.min(ASSISTANT_SEND_BATCH_LIMIT, Math.max(0, Math.floor(quota)));
}

/**
 * @param {Array<{ id: string }>} people
 * @param {{ remaining?: number } | null | undefined} usage
 */
export function defaultAssistantSelection(people, usage) {
  const count = Math.min(assistantSendCap(usage), people.length);
  return people.slice(0, count).map((person) => person.id);
}

/**
 * @param {number} cap
 * @param {{ limit?: number } | null | undefined} [usage]
 */
export function assistantSelectionCapMessage(cap, usage) {
  if (cap <= 0) return assistantMonthLimitMessage(usage?.limit);
  return getAssistantSendBatchCapMessage(ASSISTANT_SEND_BATCH_LIMIT);
}

/**
 * @param {unknown} limit
 */
export function assistantMonthLimitMessage(limit) {
  const parsed = Number(limit);
  const shown =
    Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : ASSISTANT_TEXT_MONTH_LIMIT;
  return getAssistantMonthLimitMessage(shown);
}

/**
 * Each item keeps that person's server body, including `[review link]`.
 *
 * @param {{
 *   people: Array<{ customerId?: string | null; bookingId?: string | null; body?: string | null }>;
 *   subject?: string;
 * }} args
 */
export function toAssistantSendItems({ people, subject }) {
  if (subject !== 'review_followup' && subject !== 'rebook_checkin') return [];
  return people
    .map((person) => {
      const customerId = String(person?.customerId ?? '').trim();
      const body = String(person?.body ?? '');
      if (!customerId || !body.trim()) return null;
      const bookingRaw = person?.bookingId;
      const bookingId = bookingRaw ? String(bookingRaw) : null;
      return { customerId, bookingId, subject, body };
    })
    .filter(Boolean)
    .slice(0, ASSISTANT_SEND_BATCH_LIMIT);
}

/**
 * @param {{
 *   results?: Array<{ ok?: boolean; reason?: string; name?: string }>;
 *   backlogLeft?: boolean;
 * }} args
 */
export function assistantSendResultMessage({ results, backlogLeft = false }) {
  const copy = getAssistantCopy();
  const list = Array.isArray(results) ? results : [];
  const okCount = list.filter((row) => row?.ok).length;
  const failed = list.filter((row) => row && row.ok === false);
  /** @type {string[]} */
  const parts = [];
  if (okCount === 1) parts.push(copy.sentOneText);
  else if (okCount > 1) parts.push(getAssistantSentCountLabel(okCount));

  if (failed.length === 1) {
    const phrase =
      copy.failPhrases[String(failed[0].reason ?? '')] || copy.failCouldntBeSent;
    const name = String(failed[0].name ?? '').trim();
    parts.push(name ? getAssistantFailNamed(name, phrase) : getAssistantFailUnnamed(phrase));
  } else if (failed.length > 1) {
    parts.push(getAssistantFailMany(failed.length));
  }

  if (okCount > 0 && backlogLeft) {
    parts.push(copy.sendBacklog);
  }
  if (parts.length === 0) return copy.couldntSendTexts;
  return parts.join(' ');
}
