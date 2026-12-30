import { appDateLocale, i18n } from '../../../i18n';
import { formatStartsRelative, parseBookingStartLocalMs } from '../../home/utils/bookingStart';

/**
 * @param {string} scheduledDate
 * @param {string} startTime
 * @param {number} [nowMs]
 * @param {{ variant?: 'dateTime' | 'timeOnly' }} [options] — `timeOnly` when a section header already shows the date.
 * @returns {{ dateTimeLine: string; relativeLine: string }}
 */
export function formatBookingCardSchedule(
  scheduledDate,
  startTime,
  nowMs = Date.now(),
  options = {},
) {
  const variant = options.variant ?? 'dateTime';
  const ms = parseBookingStartLocalMs(scheduledDate, startTime);
  if (!Number.isFinite(ms)) {
    return { dateTimeLine: '—', relativeLine: '' };
  }
  const d = new Date(ms);
  const locale = appDateLocale(i18n.language);
  const dateTimeLine =
    variant === 'timeOnly'
      ? d.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })
      : d.toLocaleString(locale, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
        });
  const relativeLine = formatStartsRelative(ms, nowMs);
  return { dateTimeLine, relativeLine };
}
