import { productionWebApiHttpsGuard } from '../../../lib/productionWebApiHttpsGuard';
import { resolveStripeMobileCheckoutOrigin } from '../../../lib/stripeMobileCheckoutOrigin';
import { i18n } from '../../../i18n';

/** Server 409 when the request's Chicago calendar day has passed. */
export const APPOINTMENT_REQUEST_EXPIRED_ERROR = 'This request expired.';

/**
 * @param {unknown} error
 */
export function isAppointmentRequestExpiredError(error) {
  const message = error && typeof error === 'object' && 'message' in error ? error.message : error;
  const text = String(message ?? '').trim();
  return text === APPOINTMENT_REQUEST_EXPIRED_ERROR || text === i18n.t('errors.requestExpired');
}

/**
 * Owner approves a requested appointment via the web API.
 * The server sets status to confirmed and sends the customer email and SMS.
 * Do **not** `UPDATE bookings` in Supabase, and do **not** send those messages from the app.
 *
 * @param {string | null | undefined} accessToken
 * @param {string} bookingId
 * @returns {Promise<
 *   | { ok: true; booking: { id: string; status: string; [key: string]: unknown } }
 *   | { ok: false; error: Error; httpStatus: number }
 * >}
 */
export async function patchApproveAvailabilityBooking(accessToken, bookingId) {
  const origin = resolveStripeMobileCheckoutOrigin();
  const httpsErr = productionWebApiHttpsGuard(origin);
  if (httpsErr) {
    return { ok: false, error: httpsErr, httpStatus: 0 };
  }
  if (!accessToken) {
    return { ok: false, error: new Error(i18n.t('common.notSignedIn')), httpStatus: 0 };
  }
  const id = String(bookingId ?? '').trim();
  if (!id) {
    return { ok: false, error: new Error(i18n.t('errors.missingBookingId')), httpStatus: 0 };
  }

  const encodedId = encodeURIComponent(id);
  let res;
  try {
    res = await fetch(`${origin}/api/availability/bookings/${encodedId}`, {
      method: 'PATCH',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: 'confirmed' }),
    });
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err : new Error('Network request failed'),
      httpStatus: 0,
    };
  }

  let payload =
    /** @type {{ success?: boolean; error?: string; data?: Record<string, unknown> } | null} */ (
      null
    );
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok || !payload?.success || !payload.data) {
    const message =
      typeof payload?.error === 'string' && payload.error.trim()
        ? payload.error.trim()
        : mapApproveHttpError(res.status);
    return {
      ok: false,
      error: new Error(message),
      httpStatus: res.status,
    };
  }

  const data = payload.data;
  const status = String(data.status ?? '')
    .trim()
    .toLowerCase();
  return {
    ok: true,
    booking: {
      ...data,
      id: String(data.id ?? id),
      status: status || 'confirmed',
    },
  };
}

/**
 * @param {number} httpStatus
 * @returns {string}
 */
function mapApproveHttpError(httpStatus) {
  switch (httpStatus) {
    case 400:
      return i18n.t('errors.couldNotApprove');
    case 401:
      return i18n.t('errors.signInAgainApprove');
    case 403:
      return i18n.t('errors.noPermissionApprove');
    case 404:
      return i18n.t('errors.bookingNotFound');
    case 409:
      return i18n.t('errors.couldNotApprove');
    case 500:
      return i18n.t('errors.failedToUpdateBooking');
    case 0:
      return i18n.t('errors.networkError');
    default:
      return i18n.t('errors.couldNotApproveStatus', { status: httpStatus });
  }
}
