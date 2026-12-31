import { productionWebApiHttpsGuard } from '../../../lib/productionWebApiHttpsGuard';
import { resolveStripeMobileCheckoutOrigin } from '../../../lib/stripeMobileCheckoutOrigin';
import { i18n } from '../../../i18n';

/**
 * Load one owner booking from the web API, including `payment.paidOnlineAmountCents`.
 *
 * @param {string | null | undefined} accessToken
 * @param {string} bookingId
 * @returns {Promise<
 *   | { ok: true; booking: { id: string; status?: string; payment?: Record<string, unknown> | null; [key: string]: unknown } }
 *   | { ok: false; error: Error; httpStatus: number }
 * >}
 */
export async function fetchAvailabilityBookingById(accessToken, bookingId) {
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
        : i18n.t('errors.couldNotLoadBookingDetails');
    return {
      ok: false,
      error: new Error(message),
      httpStatus: res.status,
    };
  }

  const data = payload.data;
  return {
    ok: true,
    booking: {
      ...data,
      id: String(data.id ?? id),
    },
  };
}
