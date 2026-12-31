import { productionWebApiHttpsGuard } from '../../../lib/productionWebApiHttpsGuard';
import { resolveStripeMobileCheckoutOrigin } from '../../../lib/stripeMobileCheckoutOrigin';
import { i18n } from '../../../i18n';

/**
 * Owner cancels a confirmed availability booking via the web API.
 * Server owns status update, cancel email, and membership period-visit unlink.
 * Do **not** `UPDATE bookings` in Supabase for cancel.
 *
 * @param {string | null | undefined} accessToken
 * @param {string} bookingId
 * @param {'refund' | 'keep' | null | undefined} [depositResolution]
 * @returns {Promise<
 *   | { ok: true; booking: { id: string; status: string; [key: string]: unknown } }
 *   | { ok: false; error: Error; httpStatus: number }
 * >}
 */
export async function patchCancelAvailabilityBooking(accessToken, bookingId, depositResolution) {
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
  const resolution =
    depositResolution === 'refund' || depositResolution === 'keep' ? depositResolution : null;
  let res;
  try {
    res = await fetch(`${origin}/api/availability/bookings/${encodedId}`, {
      method: 'PATCH',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(
        resolution
          ? { status: 'cancelled', depositResolution: resolution }
          : { status: 'cancelled' },
      ),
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
        : mapCancelHttpError(res.status);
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
      status: status || 'cancelled',
    },
  };
}

/**
 * @param {number} httpStatus
 * @returns {string}
 */
function mapCancelHttpError(httpStatus) {
  switch (httpStatus) {
    case 400:
      return i18n.t('errors.couldNotCancelAppointment');
    case 401:
      return i18n.t('errors.signInAgainCancel');
    case 403:
      return i18n.t('errors.couldNotCancelAppointment');
    case 404:
      return i18n.t('errors.appointmentNotFound');
    case 409:
      return i18n.t('errors.chooseRefundOrKeepDeposit');
    case 500:
    case 502:
      return i18n.t('errors.serverTryAgain');
    case 0:
      return i18n.t('errors.networkError');
    default:
      return i18n.t('errors.couldNotCancelStatus', { status: httpStatus });
  }
}
