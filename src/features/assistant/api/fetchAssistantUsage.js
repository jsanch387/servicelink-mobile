import { productionWebApiHttpsGuard } from '../../../lib/productionWebApiHttpsGuard';
import { resolveStripeMobileCheckoutOrigin } from '../../../lib/stripeMobileCheckoutOrigin';
import { ASSISTANT_API_ROUTES } from '../constants/assistantApiRoutes';
import { getAssistantCopy } from '../constants/assistantCopy';
import { i18n } from '../../../i18n';

/**
 * @param {number} httpStatus
 * @param {string | null} serverMessage
 */
function mapAssistantUsageError(httpStatus, serverMessage) {
  const copy = getAssistantCopy();
  const message = serverMessage?.trim() || '';
  if (httpStatus === 401) return message || copy.signInAgain;
  if (httpStatus === 403) return message || copy.noAccessToCustomers;
  if (httpStatus === 0) return message || copy.networkError;
  return message || copy.usageLoadError;
}

/**
 * @param {unknown} value
 * @returns {number | null}
 */
function count(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

/**
 * Text meter. Question counts stay on `chat`.
 *
 * @param {unknown} usage
 */
function presentTextUsage(usage) {
  if (!usage || typeof usage !== 'object') return null;
  const sent = count(usage.sent);
  const limit = count(usage.limit);
  const remaining = count(usage.remaining);
  if (limit == null || limit <= 0) return null;
  const left = remaining == null ? Math.max(0, limit - (sent ?? 0)) : Math.max(0, remaining);
  return {
    yearMonth: typeof usage.yearMonth === 'string' ? usage.yearMonth : '',
    sent: sent ?? Math.max(0, limit - left),
    limit,
    remaining: left,
  };
}

/**
 * Ask meter. Never read this from `usage.sent`.
 *
 * @param {unknown} chat
 */
function presentChatUsage(chat) {
  if (!chat || typeof chat !== 'object') return null;
  const used = count(chat.used);
  const limit = count(chat.limit);
  const remaining = count(chat.remaining);
  if (limit == null || limit <= 0) return null;
  const left = remaining == null ? Math.max(0, limit - (used ?? 0)) : Math.max(0, remaining);
  return {
    yearMonth: typeof chat.yearMonth === 'string' ? chat.yearMonth : '',
    used: used ?? Math.max(0, limit - left),
    limit,
    remaining: left,
  };
}

/**
 * Monthly text and Ask usage for the signed-in shop.
 *
 * @param {string | null | undefined} accessToken
 * @returns {Promise<
 *   | { ok: true; usage: object | null; chat: object | null }
 *   | { ok: false; error: Error; httpStatus: number; userMessage: string }
 * >}
 */
export async function fetchAssistantUsage(accessToken) {
  const origin = resolveStripeMobileCheckoutOrigin();
  const httpsErr = productionWebApiHttpsGuard(origin);
  if (httpsErr) {
    return {
      ok: false,
      error: httpsErr,
      httpStatus: 0,
      userMessage: mapAssistantUsageError(0, null),
    };
  }

  const token = String(accessToken ?? '').trim();
  if (!token) {
    return {
      ok: false,
      error: new Error(i18n.t('common.notSignedIn')),
      httpStatus: 401,
      userMessage: mapAssistantUsageError(401, null),
    };
  }

  let res;
  try {
    res = await fetch(`${origin}${ASSISTANT_API_ROUTES.USAGE}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Network request failed');
    return { ok: false, error, httpStatus: 0, userMessage: mapAssistantUsageError(0, null) };
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  const serverMessage =
    payload && typeof payload === 'object' && typeof payload.error === 'string'
      ? payload.error.trim()
      : null;

  if (!res.ok || !payload || payload.success !== true) {
    return {
      ok: false,
      error: new Error(serverMessage || getAssistantCopy().usageLoadError),
      httpStatus: res.status,
      userMessage: mapAssistantUsageError(res.status, serverMessage),
    };
  }

  return {
    ok: true,
    usage: presentTextUsage(payload.usage),
    chat: presentChatUsage(payload.chat),
  };
}
