import { getAssistantCopy } from '../constants/assistantCopy';
import { assistantMonthLimitMessage } from './assistantSend';

/**
 * @param {number} httpStatus
 * @param {{ error?: unknown; code?: unknown } | null | undefined} payload
 */
export function mapAssistantSendError(httpStatus, payload) {
  const copy = getAssistantCopy();
  const code = typeof payload?.code === 'string' ? payload.code : '';

  if (httpStatus === 401) {
    return {
      code: code || 'UNAUTHORIZED',
      userMessage: copy.signInAgain,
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
      userMessage: copy.noAccessToSend,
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
      userMessage: copy.textsNotSent,
      proRequired: false,
      limitReached: false,
    };
  }
  if (httpStatus === 0) {
    return {
      code: 'network',
      userMessage: copy.checkConnection,
      proRequired: false,
      limitReached: false,
    };
  }
  return {
    code: code || 'server_error',
    userMessage: copy.genericError,
    proRequired: false,
    limitReached: false,
  };
}
