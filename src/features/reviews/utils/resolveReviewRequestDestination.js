/** @typedef {'servicelink' | 'google'} ReviewRequestDestination */

/**
 * What the settings radios should show.
 * A stored Google destination is shown as ServiceLink while Google is disconnected.
 * This does not save anything.
 *
 * @param {ReviewRequestDestination | null | undefined} destination
 * @param {boolean | null | undefined} connected
 * @returns {ReviewRequestDestination}
 */
export function resolveDisplayedReviewRequestDestination(destination, connected) {
  if (connected === false) return 'servicelink';
  return destination === 'google' ? 'google' : 'servicelink';
}

/**
 * @param {boolean | null | undefined} connected
 */
export function isGoogleReviewDestinationEnabled(connected) {
  return connected === true;
}
