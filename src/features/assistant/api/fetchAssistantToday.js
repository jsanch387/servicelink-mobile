import { productionWebApiHttpsGuard } from '../../../lib/productionWebApiHttpsGuard';
import { resolveStripeMobileCheckoutOrigin } from '../../../lib/stripeMobileCheckoutOrigin';
import { ASSISTANT_API_ROUTES } from '../constants/assistantApiRoutes';
import { getAssistantCopy } from '../constants/assistantCopy';
import { i18n } from '../../../i18n';

/**
 * @param {number} httpStatus
 * @param {string | null} serverMessage
 */
function mapAssistantTodayError(httpStatus, serverMessage) {
  const copy = getAssistantCopy();
  const message = serverMessage?.trim() || '';
  if (httpStatus === 401) return message || copy.signInAgain;
  if (httpStatus === 403) return message || copy.noAccessToCustomers;
  if (httpStatus === 0) return message || copy.networkError;
  return message || copy.loadError;
}

/**
 * @param {unknown} value
 * @returns {object[]}
 */
function personList(value) {
  return Array.isArray(value) ? value : [];
}

/**
 * Due customers for the Assistant home. The server decides who is due.
 *
 * @param {string | null | undefined} accessToken
 * @returns {Promise<
 *   | { ok: true; today: { reviews: object[]; checkIns: object[]; brief?: object }; usage: object | null }
 *   | { ok: false; error: Error; httpStatus: number; userMessage: string }
 * >}
 */
export async function fetchAssistantToday(accessToken) {
  const origin = resolveStripeMobileCheckoutOrigin();
  const httpsErr = productionWebApiHttpsGuard(origin);
  if (httpsErr) {
    return {
      ok: false,
      error: httpsErr,
      httpStatus: 0,
      userMessage: mapAssistantTodayError(0, null),
    };
  }

  const token = String(accessToken ?? '').trim();
  if (!token) {
    return {
      ok: false,
      error: new Error(i18n.t('common.notSignedIn')),
      httpStatus: 401,
      userMessage: mapAssistantTodayError(401, null),
    };
  }

  let res;
  try {
    res = await fetch(`${origin}${ASSISTANT_API_ROUTES.TODAY}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Network request failed');
    return { ok: false, error, httpStatus: 0, userMessage: mapAssistantTodayError(0, null) };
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

  if (!res.ok || !payload || payload.success !== true || !payload.today) {
    return {
      ok: false,
      error: new Error(serverMessage || getAssistantCopy().loadError),
      httpStatus: res.status,
      userMessage: mapAssistantTodayError(res.status, serverMessage),
    };
  }

  return {
    ok: true,
    today: {
      ...payload.today,
      reviews: personList(payload.today.reviews),
      checkIns: personList(payload.today.checkIns),
    },
    usage: payload.usage ?? null,
  };
}
