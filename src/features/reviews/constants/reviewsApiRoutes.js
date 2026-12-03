/** Web API paths for reviews. Origin is `resolveStripeMobileCheckoutOrigin()`. */
export const API_ROUTES = Object.freeze({
  REVIEWS: '/api/reviews',
  REVIEWS_SETTINGS: '/api/reviews/settings',
  REVIEWS_GOOGLE_CONNECT: '/api/reviews/google/connect',
  REVIEWS_GOOGLE_DISCONNECT: '/api/reviews/google/disconnect',
  REVIEWS_GOOGLE_STATUS: '/api/reviews/google/status',
});

/** Prefix `WebBrowser.openAuthSessionAsync` waits for. The bridge opens this scheme. */
export const GOOGLE_REVIEWS_AUTH_RETURN_URL = 'servicelinkmobile://reviews/google';
