import { i18n } from '../../../i18n';
import { productionWebApiHttpsGuard } from '../../../lib/productionWebApiHttpsGuard';
import { resolveStripeMobileCheckoutOrigin } from '../../../lib/stripeMobileCheckoutOrigin';
import { API_ROUTES } from '../constants/reviewsApiRoutes';

/**
 * @param {unknown} payload
 * @returns {{ reviewRequestDestination: 'servicelink' | 'google' } | null}
 */
export function parseReviewSettings(payload) {
  if (!payload || typeof payload !== 'object' || payload.success !== true) return null;

  const destination = /** @type {Record<string, unknown>} */ (payload).reviewRequestDestination;
  if (destination === 'google') return { reviewRequestDestination: 'google' };
  if (destination === 'servicelink') return { reviewRequestDestination: 'servicelink' };
  return { reviewRequestDestination: 'servicelink' };
}

/**
 * Where review requests send customers. Saving uses `patchReviewSettings`.
 *
 * @param {string | null | undefined} accessToken
 * @returns {Promise<
 *   | { ok: true; settings: { reviewRequestDestination: 'servicelink' | 'google' }; httpStatus: number }
 *   | { ok: false; error: Error; httpStatus: number }
 * >}
 */
export async function fetchReviewSettings(accessToken) {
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
        i18n.t('reviews.signInAgainToLoadSettings', {
          defaultValue: 'Sign in again to load review settings.',
        }),
      ),
      httpStatus: 401,
    };
  }

  let res;
  try {
    res = await fetch(`${origin}${API_ROUTES.REVIEWS_SETTINGS}`, {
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
        : i18n.t('reviews.couldNotLoadSettings', {
            defaultValue: 'Could not load review settings.',
          });
    return { ok: false, error: new Error(message), httpStatus: res.status };
  }

  const settings = parseReviewSettings(payload);
  if (!settings) {
    return {
      ok: false,
      error: new Error(
        i18n.t('reviews.couldNotLoadSettings', {
          defaultValue: 'Could not load review settings.',
        }),
      ),
      httpStatus: res.status,
    };
  }

  return { ok: true, settings, httpStatus: res.status };
}
