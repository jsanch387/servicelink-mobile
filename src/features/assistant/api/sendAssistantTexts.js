import { productionWebApiHttpsGuard } from '../../../lib/productionWebApiHttpsGuard';
import { resolveStripeMobileCheckoutOrigin } from '../../../lib/stripeMobileCheckoutOrigin';
import { ASSISTANT_API_ROUTES } from '../constants/assistantApiRoutes';
import { ASSISTANT_SEND_BATCH_LIMIT } from '../utils/assistantSend';
import { mapAssistantSendError } from '../utils/mapAssistantSendError';

/**
 * @param {unknown} payload
 */
function readUsage(payload) {
  if (
    !payload ||
    typeof payload !== 'object' ||
    !payload.usage ||
    typeof payload.usage !== 'object'
  ) {
    return null;
  }
  return payload.usage;
}

/**
 * @param {unknown} payload
 */
function readResults(payload) {
  if (!payload || typeof payload !== 'object' || !Array.isArray(payload.results)) return [];
  return payload.results;
}

/**
 * Send the checked drafts. The shop comes from the session. Do not pass businessId.
 *
 * @param {{
 *   accessToken: string | null | undefined;
 *   items: Array<{ customerId: string; bookingId: string | null; subject: string; body: string }>;
 * }} params
 */
export async function sendAssistantTexts({ accessToken, items }) {
  const list = Array.isArray(items) ? items : [];
  if (list.length < 1 || list.length > ASSISTANT_SEND_BATCH_LIMIT) {
    return {
      ok: false,
      httpStatus: 400,
      ...mapAssistantSendError(400, { code: 'invalid_body' }),
      usage: null,
      results: [],
    };
  }

  const origin = resolveStripeMobileCheckoutOrigin();
  const httpsErr = productionWebApiHttpsGuard(origin);
  if (httpsErr) {
    return {
      ok: false,
      httpStatus: 0,
      ...mapAssistantSendError(0, null),
      usage: null,
      results: [],
    };
  }

  const token = String(accessToken ?? '').trim();
  if (!token) {
    return {
      ok: false,
      httpStatus: 401,
      ...mapAssistantSendError(401, null),
      usage: null,
      results: [],
    };
  }

  let res;
  try {
    res = await fetch(`${origin}${ASSISTANT_API_ROUTES.SEND}`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ items: list }),
    });
  } catch {
    return {
      ok: false,
      httpStatus: 0,
      ...mapAssistantSendError(0, null),
      usage: null,
      results: [],
    };
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  const usage = readUsage(payload);
  const results = readResults(payload);

  if (!res.ok || !payload || payload.success !== true) {
    const mapped = mapAssistantSendError(res.status, payload);
    return { ok: false, httpStatus: res.status, ...mapped, usage, results };
  }

  return {
    ok: true,
    recorded: Number(payload.recorded) || 0,
    usage,
    results,
  };
}
