import { i18n } from '../../../i18n';
import { productionWebApiHttpsGuard } from '../../../lib/productionWebApiHttpsGuard';
import { resolveStripeMobileCheckoutOrigin } from '../../../lib/stripeMobileCheckoutOrigin';
import { API_ROUTES } from '../constants/reviewsApiRoutes';

/**
 * @param {number} httpStatus
 * @param {string | null} serverMessage
 */
export function mapGoogleReviewDisconnectError(httpStatus, serverMessage) {
  const message = serverMessage?.trim() || '';
  if (httpStatus === 401) {
    return (
      message ||
      i18n.t('reviews.signInAgainToDisconnectGoogle', {
        defaultValue: 'Sign in again to disconnect Google.',
      })
    );
  }
  if (httpStatus === 0) {
    return (
      message ||
      i18n.t('reviews.networkError', {
        defaultValue: 'Network error. Check your connection and try again.',
      })
    );
  }
  return (
    message ||
    i18n.t('reviews.couldNotDisconnectGoogle', { defaultValue: 'Could not disconnect Google.' })
  );
}

/**
 * Removes the Google connection for the signed-in shop.
 * The server clears imported Google reviews and resets the review destination.
 * Do not send businessId.
 *
 * @param {string | null | undefined} accessToken
 * @returns {Promise<
 *   | { ok: true }
 *   | { ok: false; error: Error; httpStatus: number; userMessage: string }
 * >}
 */
export async function postGoogleReviewDisconnect(accessToken) {
  const origin = resolveStripeMobileCheckoutOrigin();
  const httpsErr = productionWebApiHttpsGuard(origin);
  if (httpsErr) {
    return {
      ok: false,
      error: httpsErr,
      httpStatus: 0,
      userMessage: mapGoogleReviewDisconnectError(0, httpsErr.message),
    };
  }

  const token = String(accessToken ?? '').trim();
  if (!token) {
    const error = new Error(i18n.t('common.notSignedIn'));
    return {
      ok: false,
      error,
      httpStatus: 401,
      userMessage: mapGoogleReviewDisconnectError(401, null),
    };
  }

  let res;
  try {
    res = await fetch(`${origin}${API_ROUTES.REVIEWS_GOOGLE_DISCONNECT}`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Network request failed');
    return {
      ok: false,
      error,
      httpStatus: 0,
      userMessage: mapGoogleReviewDisconnectError(0, null),
    };
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  const serverMessage =
    payload &&
    typeof payload === 'object' &&
    typeof payload.error === 'string' &&
    payload.error.trim()
      ? payload.error.trim()
      : null;

  if (!res.ok || !payload || payload.success !== true) {
    return {
      ok: false,
      error: new Error(
        serverMessage ||
          i18n.t('reviews.couldNotDisconnectGoogle', {
            defaultValue: 'Could not disconnect Google.',
          }),
      ),
      httpStatus: res.status,
      userMessage: mapGoogleReviewDisconnectError(res.status, serverMessage),
    };
  }

  return { ok: true };
}
