import { i18n } from '../../../i18n';
import { productionWebApiHttpsGuard } from '../../../lib/productionWebApiHttpsGuard';
import { resolveStripeMobileCheckoutOrigin } from '../../../lib/stripeMobileCheckoutOrigin';
import { API_ROUTES } from '../constants/reviewsApiRoutes';
import { mapDashboardReviewToModel } from '../utils/reviewModel';

/**
 * @param {number} httpStatus
 * @param {string | null} serverMessage
 */
export function mapReviewReplyError(httpStatus, serverMessage) {
  const message = serverMessage?.trim() || '';
  if (httpStatus === 400) {
    return (
      message ||
      i18n.t('reviews.couldNotPostThisReply', { defaultValue: 'Could not post this reply.' })
    );
  }
  if (httpStatus === 401) {
    return (
      message ||
      i18n.t('reviews.signInAgainToReply', {
        defaultValue: 'Sign in again to reply to a review.',
      })
    );
  }
  if (httpStatus === 403) {
    return (
      message ||
      i18n.t('reviews.noPermissionToReply', {
        defaultValue: 'You don’t have permission to reply to reviews.',
      })
    );
  }
  if (httpStatus === 404) {
    return (
      message ||
      i18n.t('reviews.reviewNotFound', { defaultValue: 'That review could not be found.' })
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
    i18n.t('reviews.couldNotPostThisReply', { defaultValue: 'Could not post this reply.' })
  );
}

/**
 * Saves a public reply on a ServiceLink review. Shop comes from the session.
 * Do not send businessId. Do not call this for a Google review id.
 *
 * @param {string | null | undefined} accessToken
 * @param {string} reviewId
 * @param {string} ownerReplyBody trimmed, 1–1000 chars
 * @returns {Promise<
 *   | { ok: true; review: import('../utils/reviewModel').ReviewListItem }
 *   | { ok: false; error: Error; httpStatus: number; userMessage: string }
 * >}
 */
export async function patchReviewReply(accessToken, reviewId, ownerReplyBody) {
  const id = String(reviewId ?? '').trim();
  const reply = String(ownerReplyBody ?? '').trim();
  if (!id || !reply) {
    const error = new Error(
      i18n.t('reviews.couldNotPostThisReply', { defaultValue: 'Could not post this reply.' }),
    );
    return {
      ok: false,
      error,
      httpStatus: 400,
      userMessage: mapReviewReplyError(400, null),
    };
  }

  const origin = resolveStripeMobileCheckoutOrigin();
  const httpsErr = productionWebApiHttpsGuard(origin);
  if (httpsErr) {
    return {
      ok: false,
      error: httpsErr,
      httpStatus: 0,
      userMessage: mapReviewReplyError(0, httpsErr.message),
    };
  }

  const token = String(accessToken ?? '').trim();
  if (!token) {
    const error = new Error(i18n.t('common.notSignedIn'));
    return {
      ok: false,
      error,
      httpStatus: 401,
      userMessage: mapReviewReplyError(401, null),
    };
  }

  let res;
  try {
    res = await fetch(`${origin}${API_ROUTES.REVIEWS}/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ownerReplyBody: reply }),
    });
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Network request failed');
    return {
      ok: false,
      error,
      httpStatus: 0,
      userMessage: mapReviewReplyError(0, null),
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

  const review =
    payload && typeof payload === 'object' && payload.review && typeof payload.review === 'object'
      ? mapDashboardReviewToModel(payload.review)
      : null;

  if (!res.ok || !payload || payload.success !== true || !review?.id) {
    return {
      ok: false,
      error: new Error(
        serverMessage ||
          i18n.t('reviews.couldNotPostThisReply', { defaultValue: 'Could not post this reply.' }),
      ),
      httpStatus: res.status,
      userMessage: mapReviewReplyError(res.status, serverMessage),
    };
  }

  return { ok: true, review };
}
