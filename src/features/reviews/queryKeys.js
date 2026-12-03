/** @type {const} */
export const REVIEWS_QUERY_ROOT = ['reviews'];

export function reviewsInboxQueryKey(userId) {
  return [...REVIEWS_QUERY_ROOT, 'inbox', userId ?? 'none'];
}

export function reviewsSettingsQueryKey(userId) {
  return [...REVIEWS_QUERY_ROOT, 'settings', userId ?? 'none'];
}

export function reviewsGoogleStatusQueryKey(userId) {
  return [...REVIEWS_QUERY_ROOT, 'google-status', userId ?? 'none'];
}
