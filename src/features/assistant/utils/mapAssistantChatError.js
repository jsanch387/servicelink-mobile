import { ASSISTANT_CHAT_LIMIT_MESSAGE } from '../constants/assistantCopy';

const GENERIC = 'Something went wrong. Try again.';

/**
 * @param {number} httpStatus
 * @param {{ error?: unknown; code?: unknown } | null | undefined} payload
 */
export function mapAssistantChatError(httpStatus, payload) {
  const code = typeof payload?.code === 'string' ? payload.code : '';
  const serverError = typeof payload?.error === 'string' ? payload.error.trim() : '';
  const shortServer = serverError.length > 0 && serverError.length <= 180 ? serverError : '';

  if (httpStatus === 401) {
    return { code: code || 'UNAUTHORIZED', userMessage: 'Sign in again to use the assistant.' };
  }
  if (httpStatus === 403 && code === 'pro_required') {
    return { code, userMessage: '', proRequired: true };
  }
  if (httpStatus === 403) {
    return {
      code: code || 'forbidden',
      userMessage: shortServer || "You don't have access to this.",
    };
  }
  if (httpStatus === 400) {
    return {
      code: code || 'invalid_body',
      userMessage: shortServer || 'That question could not be sent.',
    };
  }
  if (httpStatus === 429 && code === 'chat_limit_reached') {
    return {
      code,
      userMessage: ASSISTANT_CHAT_LIMIT_MESSAGE,
      disableSend: true,
    };
  }
  if (httpStatus === 429) {
    return { code: code || 'rate_limited', userMessage: 'Try again in a few minutes.' };
  }
  if (httpStatus === 503 && code === 'chat_disabled') {
    return { code, userMessage: 'Ask is temporarily unavailable.' };
  }
  if (httpStatus === 503) {
    return { code: code || 'chat_not_configured', userMessage: 'Ask is unavailable right now.' };
  }
  if (httpStatus === 0) {
    return { code: 'network', userMessage: 'Check your connection and try again.' };
  }
  return { code: code || 'server_error', userMessage: shortServer || GENERIC };
}
