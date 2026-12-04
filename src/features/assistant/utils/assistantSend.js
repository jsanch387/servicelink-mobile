/** Server rejects more than this in one send. */
export const ASSISTANT_SEND_BATCH_LIMIT = 10;

/** Shown when the today payload has not included a limit yet. */
export const ASSISTANT_TEXT_MONTH_LIMIT = 30;

const FAIL_PHRASE = {
  no_phone: 'is missing a phone number',
  invalid_number: 'has a number we cannot text',
  sms_opt_out: 'opted out of texts',
  limit_reached: 'hit the monthly text limit',
  invalid_body: 'had no message',
  already_reviewed: 'already left a review',
  no_booking: 'could not get a review link',
  review_link_failed: 'could not get a review link',
  duplicate: 'already got a text today',
  not_configured: 'could not be texted',
  not_eligible: 'could not be texted',
  record_failed: 'may have been texted, but it was not saved',
};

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
  return `Send up to ${ASSISTANT_SEND_BATCH_LIMIT} texts at a time.`;
}

/**
 * @param {unknown} limit
 */
export function assistantMonthLimitMessage(limit) {
  const parsed = Number(limit);
  const shown =
    Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : ASSISTANT_TEXT_MONTH_LIMIT;
  return `Monthly text limit reached (${shown}).`;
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
  const list = Array.isArray(results) ? results : [];
  const okCount = list.filter((row) => row?.ok).length;
  const failed = list.filter((row) => row && row.ok === false);
  /** @type {string[]} */
  const parts = [];
  if (okCount === 1) parts.push('Sent 1 text.');
  else if (okCount > 1) parts.push(`Sent ${okCount} texts.`);

  if (failed.length === 1) {
    const phrase = FAIL_PHRASE[String(failed[0].reason ?? '')] || "couldn't be sent";
    const name = String(failed[0].name ?? '').trim();
    parts.push(name ? `${name} ${phrase}.` : `1 ${phrase}.`);
  } else if (failed.length > 1) {
    parts.push(`${failed.length} couldn't be sent.`);
  }

  if (okCount > 0 && backlogLeft) {
    parts.push('Others are still here if you want another batch.');
  }
  if (parts.length === 0) return "Couldn't send those texts.";
  return parts.join(' ');
}
