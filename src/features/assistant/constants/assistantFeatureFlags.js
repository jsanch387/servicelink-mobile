/**
 * Assistant is in beta. Only these logins see More → Assistant and its screens.
 *
 * @type {readonly string[]}
 */
export const ASSISTANT_BETA_EMAILS = ['jesuss387@gmail.com'];

/**
 * @param {string | null | undefined} email
 * @returns {boolean}
 */
export function canSeeAssistant(email) {
  const normalized = String(email ?? '')
    .trim()
    .toLowerCase();
  if (!normalized) return false;
  return ASSISTANT_BETA_EMAILS.some((entry) => entry.trim().toLowerCase() === normalized);
}
