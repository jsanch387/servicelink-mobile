import { getAssistantCopy } from '../constants/assistantCopy';

/**
 * @param {number} httpStatus
 * @param {{ error?: unknown; code?: unknown } | null | undefined} payload
 */
export function mapAssistantChatError(httpStatus, payload) {
  const copy = getAssistantCopy();
  const code = typeof payload?.code === 'string' ? payload.code : '';
  const serverError = typeof payload?.error === 'string' ? payload.error.trim() : '';
  const shortServer = serverError.length > 0 && serverError.length <= 180 ? serverError : '';

  if (httpStatus === 401) {
    return { code: code || 'UNAUTHORIZED', userMessage: copy.signInAgain };
  }
  if (httpStatus === 403 && code === 'pro_required') {
    return { code, userMessage: '', proRequired: true };
  }
  if (httpStatus === 403) {
    return {
      code: code || 'forbidden',
      userMessage: shortServer || copy.noAccess,
    };
  }
  if (httpStatus === 400) {
    return {
      code: code || 'invalid_body',
      userMessage: shortServer || copy.questionNotSent,
    };
  }
  if (httpStatus === 429 && code === 'chat_limit_reached') {
    return {
      code,
      userMessage: copy.chatLimitMessage,
      disableSend: true,
    };
  }
  if (httpStatus === 429) {
    return { code: code || 'rate_limited', userMessage: copy.tryAgainMinutes };
  }
  if (httpStatus === 503 && code === 'chat_disabled') {
    return { code, userMessage: copy.askUnavailableTemp };
  }
  if (httpStatus === 503) {
    return { code: code || 'chat_not_configured', userMessage: copy.askUnavailable };
  }
  if (httpStatus === 0) {
    return { code: 'network', userMessage: copy.checkConnection };
  }
  return { code: code || 'server_error', userMessage: shortServer || copy.genericError };
}
