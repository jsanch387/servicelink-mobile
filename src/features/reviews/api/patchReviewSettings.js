import { i18n } from '../../../i18n';
import { productionWebApiHttpsGuard } from '../../../lib/productionWebApiHttpsGuard';
import { resolveStripeMobileCheckoutOrigin } from '../../../lib/stripeMobileCheckoutOrigin';
import { API_ROUTES } from '../constants/reviewsApiRoutes';
import { parseReviewSettings } from './fetchReviewSettings';

/**
 * @param {number} httpStatus
 * @param {string | null} serverMessage
 */
export function mapReviewSettingsSaveError(httpStatus, serverMessage) {
  const message = serverMessage?.trim() || '';
  if (httpStatus === 400) {
    return (
      message ||
      i18n.t('reviews.couldNotSaveDestination', {
        defaultValue: 'Could not save where review requests go.',
      })
    );
  }
  if (httpStatus === 401) {
    return (
      message ||
      i18n.t('reviews.signInAgainToSaveSettings', {
        defaultValue: 'Sign in again to save review settings.',
      })
    );
  }
  if (httpStatus === 403) {
    return (
      message ||
      i18n.t('reviews.noPermissionToChangeSettings', {
        defaultValue: 'You don’t have permission to change review settings.',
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
    i18n.t('reviews.couldNotSaveSettings', { defaultValue: 'Could not save review settings.' })
  );
}

/**
 * Saves where review requests send customers. Shop comes from the session.
 * Do not send businessId.
 *
 * @param {string | null | undefined} accessToken
 * @param {'servicelink' | 'google'} destination
 * @returns {Promise<
 *   | { ok: true; settings: { reviewRequestDestination: 'servicelink' | 'google' }; httpStatus: number }
 *   | { ok: false; error: Error; httpStatus: number; userMessage: string }
 * >}
 */
export async function patchReviewSettings(accessToken, destination) {
  if (destination !== 'servicelink' && destination !== 'google') {
    const error = new Error('reviewRequestDestination must be servicelink or google');
    return {
      ok: false,
      error,
      httpStatus: 400,
      userMessage: mapReviewSettingsSaveError(400, null),
    };
  }

  const origin = resolveStripeMobileCheckoutOrigin();
  const httpsErr = productionWebApiHttpsGuard(origin);
  if (httpsErr) {
    return {
      ok: false,
      error: httpsErr,
      httpStatus: 0,
      userMessage: mapReviewSettingsSaveError(0, httpsErr.message),
    };
  }

  const token = String(accessToken ?? '').trim();
  if (!token) {
    const error = new Error(i18n.t('common.notSignedIn'));
    return {
      ok: false,
      error,
      httpStatus: 401,
      userMessage: mapReviewSettingsSaveError(401, null),
    };
  }

  let res;
  try {
    res = await fetch(`${origin}${API_ROUTES.REVIEWS_SETTINGS}`, {
      method: 'PATCH',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ reviewRequestDestination: destination }),
    });
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Network request failed');
    return {
      ok: false,
      error,
      httpStatus: 0,
      userMessage: mapReviewSettingsSaveError(0, null),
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

  const settings = parseReviewSettings(payload);
  if (!res.ok || !settings) {
    return {
      ok: false,
      error: new Error(
        serverMessage ||
          i18n.t('reviews.couldNotSaveSettings', {
            defaultValue: 'Could not save review settings.',
          }),
      ),
      httpStatus: res.status,
      userMessage: mapReviewSettingsSaveError(res.status, serverMessage),
    };
  }

  return { ok: true, settings, httpStatus: res.status };
}
