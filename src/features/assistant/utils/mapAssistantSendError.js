import { assistantMonthLimitMessage } from './assistantSend';

const GENERIC = 'Something went wrong. Try again.';

/**
 * @param {number} httpStatus
 * @param {{ error?: unknown; code?: unknown } | null | undefined} payload
 */
export function mapAssistantSendError(httpStatus, payload) {
  const code = typeof payload?.code === 'string' ? payload.code : '';

  if (httpStatus === 401) {
    return {
      code: code || 'UNAUTHORIZED',
      userMessage: 'Sign in again to use the assistant.',
      proRequired: false,
      limitReached: false,
    };
  }
  if (httpStatus === 403 && code === 'pro_required') {
    return { code, userMessage: '', proRequired: true, limitReached: false };
  }
  if (httpStatus === 403) {
    return {
      code: code || 'forbidden',
      userMessage: "You don't have access to send these texts.",
      proRequired: false,
      limitReached: false,
    };
  }
  if (httpStatus === 409 || code === 'limit_reached') {
    return {
      code: 'limit_reached',
      userMessage: assistantMonthLimitMessage(payload?.usage?.limit),
      proRequired: false,
      limitReached: true,
    };
  }
  if (httpStatus === 400) {
    return {
      code: code || 'invalid_body',
      userMessage: 'Those texts could not be sent. Try again.',
      proRequired: false,
      limitReached: false,
    };
  }
  if (httpStatus === 0) {
    return {
      code: 'network',
      userMessage: 'Check your connection and try again.',
      proRequired: false,
      limitReached: false,
    };
  }
  return {
    code: code || 'server_error',
    userMessage: GENERIC,
    proRequired: false,
    limitReached: false,
  };
}
