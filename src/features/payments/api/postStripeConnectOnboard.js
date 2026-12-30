import {
  assertStripeCheckoutOriginAllowed,
  resolveStripeMobileCheckoutOrigin,
} from '../../../lib/stripeMobileCheckoutOrigin';
import { i18n } from '../../../i18n';

/**
 * Start or resume Stripe Connect Express onboarding (mobile).
 *
 * POST `/api/stripe/connect/onboard` with `{ "client": "mobile" }`.
 *
 * Contract v2 note: for `client: "mobile"`, the web server should mint Account Links with HTTPS
 * bridge routes (`/mobile-bridge/connect-return` + `/mobile-bridge/connect-refresh`). Bridge pages
 * then deep-link back to the app. Stripe rejects custom schemes directly in Account Link
 * `return_url` / `refresh_url`.
 *
 * @param {string | null | undefined} accessToken
 * @returns {Promise<{ url: string } | { error: Error; httpStatus: number }>}
 */
export async function postStripeConnectOnboard(accessToken) {
  const origin = resolveStripeMobileCheckoutOrigin();
  if (!origin) {
    return { error: new Error('EXPO_PUBLIC_WEB_APP_URL is not set'), httpStatus: 0 };
  }
  if (!accessToken) {
    return { error: new Error(i18n.t('common.notSignedIn')), httpStatus: 0 };
  }
  try {
    assertStripeCheckoutOriginAllowed(origin);
  } catch (error) {
    return {
      error: error instanceof Error ? error : new Error('Invalid web origin'),
      httpStatus: 0,
    };
  }

  let res;
  try {
    res = await fetch(`${origin}/api/stripe/connect/onboard`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ client: 'mobile' }),
    });
  } catch (error) {
    return {
      error: error instanceof Error ? error : new Error('Network request failed'),
      httpStatus: 0,
    };
  }

  let body = {};
  try {
    body = await res.json();
  } catch {
    body = {};
  }

  const serverError =
    typeof body?.error === 'string'
      ? body.error
      : typeof body?.message === 'string'
        ? body.message
        : null;

  const failed = !res.ok || body?.success === false;
  if (failed) {
    const msg = serverError || `Request failed (${res.status})`;
    return { error: new Error(msg), httpStatus: res.status };
  }

  if (body?.success === true && typeof body?.url === 'string' && body.url.length > 0) {
    return { url: body.url };
  }

  return {
    error: new Error(serverError || i18n.t('errors.invalidResponse')),
    httpStatus: res.status,
  };
}
