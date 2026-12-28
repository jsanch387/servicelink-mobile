import { i18n } from '../../../i18n';

/**
 * Day planner + list UI: map raw booking status to a stable visual kind.
 *
 * @param {string | null | undefined} status
 * @returns {'cancelled' | 'completed' | 'requested' | 'scheduled'}
 */
export function getBookingStatusVisualKind(status) {
  const s = String(status ?? '')
    .toLowerCase()
    .trim();
  if (s === 'cancelled' || s === 'canceled') {
    return 'cancelled';
  }
  if (s === 'completed' || s === 'complete') {
    return 'completed';
  }
  if (s === 'requested') {
    return 'requested';
  }
  return 'scheduled';
}

/**
 * Short label shown on planner blocks / pills.
 *
 * @param {string | null | undefined} status
 */
export function getBookingStatusLabel(status) {
  switch (getBookingStatusVisualKind(status)) {
    case 'cancelled':
      return i18n.t('bookings.statusCanceled');
    case 'completed':
      return i18n.t('bookings.statusCompleted');
    case 'requested':
      return i18n.t('bookings.statusRequested');
    default:
      return i18n.t('bookings.statusUpcoming');
  }
}
