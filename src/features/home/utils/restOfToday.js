import { appDateLocale, i18n } from '../../../i18n';
import { getBookingStatusVisualKind } from '../../bookings/utils/bookingStatusVisual';
import { actualDurationLabel } from '../../bookings/utils/formatActualDuration';
import { getBookingServiceLabelParts } from '../../bookings/utils/formatBookingServiceLabel';

/**
 * @typedef {'scheduled' | 'completed' | 'cancelled'} RestOfTodayStatusKind
 */

/**
 * Convert bookings rows into UI timeline items (full day: upcoming, completed, canceled).
 *
 * @param {object[] | null | undefined} rows
 * @returns {{
 *   id: string;
 *   time: string;
 *   title: string;
 *   extraCount: number;
 *   statusKind: RestOfTodayStatusKind;
 *   actualDuration: string | null;
 * }[]}
 */
export function mapBookingsToRestOfTodayItems(rows) {
  return (rows ?? []).map((row) => {
    const time = new Date(`${row.scheduled_date}T${row.start_time}`).toLocaleTimeString(
      appDateLocale(i18n.language),
      {
        hour: 'numeric',
        minute: '2-digit',
      },
    );
    const statusKind = getBookingStatusVisualKind(row?.status);
    const { primary, extraCount } = getBookingServiceLabelParts(row);
    return {
      id: row.id,
      time,
      title: primary,
      extraCount,
      statusKind,
      actualDuration: actualDurationLabel(row),
    };
  });
}
