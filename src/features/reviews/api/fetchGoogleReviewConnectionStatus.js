import { i18n } from '../../../i18n';
import { productionWebApiHttpsGuard } from '../../../lib/productionWebApiHttpsGuard';
import { resolveStripeMobileCheckoutOrigin } from '../../../lib/stripeMobileCheckoutOrigin';
import { API_ROUTES } from '../constants/reviewsApiRoutes';

/**
 * @param {unknown} payload
 * @returns {{
 *   connected: boolean;
 *   locationTitle: string | null;
 *   lastSyncedAt: string | null;
 *   googleReviewUrl: string | null;
 *   googlePlaceId: string | null;
 * } | null}
 */
export function parseGoogleReviewConnectionStatus(payload) {
  if (!payload || typeof payload !== 'object' || payload.success !== true) {
    return null;
  }

  const record = /** @type {Record<string, unknown>} */ (payload);
  const reviewUrl = typeof record.googleReviewUrl === 'string' ? record.googleReviewUrl.trim() : '';
  const placeId = typeof record.googlePlaceId === 'string' ? record.googlePlaceId.trim() : '';
  return {
    connected: record.connected === true,
    locationTitle:
      typeof record.locationTitle === 'string' && record.locationTitle.trim()
        ? record.locationTitle.trim()
        : null,
    lastSyncedAt: typeof record.lastSyncedAt === 'string' ? record.lastSyncedAt : null,
    googleReviewUrl: reviewUrl || null,
    googlePlaceId: placeId || null,
  };
}

/**
 * Owner Google connection. Does not start OAuth and does not read Google tables.
 *
 * @param {string | null | undefined} accessToken
 * @returns {Promise<
 *   | {
 *       ok: true;
 *       status: {
 *         connected: boolean;
 *         locationTitle: string | null;
 *         lastSyncedAt: string | null;
 *         googleReviewUrl: string | null;
 *         googlePlaceId: string | null;
 *       };
 *       httpStatus: number;
 *     }
 *   | { ok: false; error: Error; httpStatus: number }
 * >}
 */
export async function fetchGoogleReviewConnectionStatus(accessToken) {
  const origin = resolveStripeMobileCheckoutOrigin();
  const httpsErr = productionWebApiHttpsGuard(origin);
  if (httpsErr) {
    return { ok: false, error: httpsErr, httpStatus: 0 };
  }

  const token = String(accessToken ?? '').trim();
  if (!token) {
    return {
      ok: false,
      error: new Error(
        i18n.t('reviews.signInAgainToLoadGoogle', {
          defaultValue: 'Sign in again to load Google reviews.',
        }),
      ),
      httpStatus: 401,
    };
  }

  let res;
  try {
    res = await fetch(`${origin}${API_ROUTES.REVIEWS_GOOGLE_STATUS}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    return {
      ok: false,
      error: new Error(
        i18n.t('reviews.networkRequestFailed', { defaultValue: 'Network request failed' }),
      ),
      httpStatus: 0,
    };
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    const message =
      payload &&
      typeof payload === 'object' &&
      typeof payload.error === 'string' &&
      payload.error.trim()
        ? payload.error.trim()
        : i18n.t('reviews.couldNotLoadGoogle', {
            defaultValue: 'Could not load Google connection.',
          });
    return { ok: false, error: new Error(message), httpStatus: res.status };
  }

  const status = parseGoogleReviewConnectionStatus(payload);
  if (!status) {
    return {
      ok: false,
      error: new Error(
        i18n.t('reviews.couldNotLoadGoogle', {
          defaultValue: 'Could not load Google connection.',
        }),
      ),
      httpStatus: res.status,
    };
  }

  return { ok: true, status, httpStatus: res.status };
}
