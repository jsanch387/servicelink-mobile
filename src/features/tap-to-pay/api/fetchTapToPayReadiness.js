import { productionWebApiHttpsGuard } from '../../../lib/productionWebApiHttpsGuard';
import { resolveStripeMobileCheckoutOrigin } from '../../../lib/stripeMobileCheckoutOrigin';
import { mapTapToPayHttpError } from '../utils/mapTapToPayHttpError';
import { i18n } from '../../../i18n';

/** Shop owner or active teammate. Does not return secrets or bank details. */
export const TAP_TO_PAY_READINESS_PATH = '/api/availability/tap-to-pay/readiness';

/**
 * @typedef {object} TapToPayReadiness
 * @property {boolean} ready
 * @property {string | null} stripeAccountId
 * @property {string | null} terminalLocationId
 * @property {string | null} merchantDisplayName
 */

/**
 * @param {unknown} value
 * @returns {string | null}
 */
function trimmedOrNull(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed || null;
}

/**
 * GET /api/availability/tap-to-pay/readiness
 * `ready` is true only when the shop Connect account can take charges.
 *
 * @param {string | null | undefined} accessToken
 * @returns {Promise<
 *   | ({ ok: true } & TapToPayReadiness)
 *   | { ok: false; error: Error; httpStatus: number }
 * >}
 */
export async function fetchTapToPayReadiness(accessToken) {
  const origin = resolveStripeMobileCheckoutOrigin();
  const httpsErr = productionWebApiHttpsGuard(origin);
  if (httpsErr) {
    return { ok: false, error: httpsErr, httpStatus: 0 };
  }
  if (!accessToken) {
    return { ok: false, error: new Error(i18n.t('common.notSignedIn')), httpStatus: 0 };
  }

  const url = `${origin}${TAP_TO_PAY_READINESS_PATH}`;
  let res;
  try {
    res = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
    });
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err : new Error('Network request failed'),
      httpStatus: 0,
    };
  }

  /** @type {Record<string, unknown>} */
  let payload = {};
  try {
    const body = await res.json();
    if (body && typeof body === 'object' && !Array.isArray(body)) {
      payload = body;
    }
  } catch {
    payload = {};
  }

  if (!res.ok) {
    const serverMessage = typeof payload.error === 'string' ? payload.error : null;
    return {
      ok: false,
      error: new Error(mapTapToPayHttpError(res.status, serverMessage)),
      httpStatus: res.status,
    };
  }

  return {
    ok: true,
    ready: payload.ready === true,
    stripeAccountId: trimmedOrNull(payload.stripeAccountId),
    terminalLocationId: trimmedOrNull(payload.terminalLocationId),
    merchantDisplayName: trimmedOrNull(payload.merchantDisplayName),
  };
}
