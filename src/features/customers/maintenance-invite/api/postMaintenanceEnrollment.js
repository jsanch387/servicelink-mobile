import { productionWebApiHttpsGuard } from '../../../../lib/productionWebApiHttpsGuard';
import { resolveStripeMobileCheckoutOrigin } from '../../../../lib/stripeMobileCheckoutOrigin';
import {
  MAINTENANCE_CREATION_DISABLED,
  MAINTENANCE_CREATION_DISABLED_MESSAGE,
} from '../../../maintenance/constants';
import { i18n } from '../../../../i18n';

/**
 * @typedef {object} MaintenanceEnrollmentSendData
 * @property {string} id
 * @property {string} customerViewUrl
 * @property {boolean} emailSent
 * @property {string} [notifiedEmail]
 * @property {string} [emailError]
 */

function createRequestId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `mobile-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

/**
 * @param {Headers} headers
 * @returns {string | undefined}
 */
function readRequestIdHeader(headers) {
  return (
    (
      headers.get('X-Request-ID') ??
      headers.get('x-request-id') ??
      headers.get('X-Correlation-ID') ??
      headers.get('x-correlation-id') ??
      undefined
    )?.trim() || undefined
  );
}

/**
 * @param {number} httpStatus
 * @param {string | null} serverMessage
 * @returns {string}
 */
export function mapMaintenanceEnrollmentHttpError(httpStatus, serverMessage) {
  const fallback = serverMessage?.trim() || null;
  if (httpStatus === 401) {
    return i18n.t('errors.signInToSendMaintenanceOffers');
  }
  if (httpStatus === 403) {
    return i18n.t('errors.noPermissionSendOffers');
  }
  if (httpStatus === 404) {
    return i18n.t('errors.customerNotFoundRemoved');
  }
  if (httpStatus === 400) {
    return fallback || i18n.t('errors.checkFormAndRetry');
  }
  if (httpStatus === 409) {
    return fallback || i18n.t('errors.timeUnavailableTryAgain');
  }
  if (httpStatus === 500) {
    return fallback || i18n.t('errors.serverTryAgain');
  }
  if (httpStatus === 0) {
    return fallback || i18n.t('errors.networkError');
  }
  return fallback || i18n.t('errors.couldNotSendOfferStatus', { status: httpStatus });
}

/**
 * `POST /api/maintenance/enrollments` — same handler as web CRM enroll flow.
 *
 * @param {string | null | undefined} accessToken
 * @param {Record<string, unknown>} body
 * @returns {Promise<
 *   | { ok: true; data: MaintenanceEnrollmentSendData; requestId?: string }
 *   | { ok: false; error: Error; httpStatus: number; requestId?: string }
 * >}
 */
export async function postMaintenanceEnrollment(accessToken, body) {
  if (MAINTENANCE_CREATION_DISABLED) {
    return {
      ok: false,
      error: new Error(MAINTENANCE_CREATION_DISABLED_MESSAGE),
      httpStatus: 410,
    };
  }

  const origin = resolveStripeMobileCheckoutOrigin();
  const httpsErr = productionWebApiHttpsGuard(origin);
  if (httpsErr) {
    return { ok: false, error: httpsErr, httpStatus: 0 };
  }
  if (!accessToken) {
    return { ok: false, error: new Error(i18n.t('common.notSignedIn')), httpStatus: 0 };
  }

  const requestId = createRequestId();

  let res;
  try {
    res = await fetch(`${origin}/api/maintenance/enrollments`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'X-Request-ID': requestId,
      },
      body: JSON.stringify(body),
    });
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err : new Error('Network request failed'),
      httpStatus: 0,
    };
  }

  const echoedRequestId = readRequestIdHeader(res.headers) ?? requestId;

  let payload = {};
  try {
    payload = await res.json();
  } catch {
    payload = {};
  }

  const serverError =
    typeof payload?.error === 'string'
      ? payload.error
      : typeof payload?.message === 'string'
        ? payload.message
        : null;

  const rawData = payload?.data && typeof payload.data === 'object' ? payload.data : null;
  const id = rawData && typeof rawData.id === 'string' ? rawData.id.trim() : '';
  const customerViewUrl =
    rawData && typeof rawData.customerViewUrl === 'string' ? rawData.customerViewUrl.trim() : '';
  const emailSent = rawData && typeof rawData.emailSent === 'boolean' ? rawData.emailSent : false;
  const notifiedEmail =
    rawData && typeof rawData.notifiedEmail === 'string' ? rawData.notifiedEmail.trim() : undefined;
  const emailError =
    rawData && typeof rawData.emailError === 'string' ? rawData.emailError.trim() : undefined;

  if (res.status === 201 && payload?.success === true && id && customerViewUrl) {
    return {
      ok: true,
      data: {
        id,
        customerViewUrl,
        emailSent,
        notifiedEmail,
        emailError,
      },
      requestId: echoedRequestId,
    };
  }

  const msg = mapMaintenanceEnrollmentHttpError(res.status, serverError);
  return {
    ok: false,
    error: new Error(msg),
    httpStatus: res.status,
    requestId: echoedRequestId,
  };
}
