import { i18n } from '../../../../i18n';
import { parseBookingStartLocalMs } from '../../../home/utils/bookingStart';

const DEFAULT_DURATION_MINUTES = 60;

/**
 * Event fields for the system calendar sheet.
 *
 * @param {object} input
 * @param {string} [input.customerName]
 * @param {string} [input.serviceName]
 * @param {string} [input.scheduledDate]
 * @param {string} [input.startTime]
 * @param {number | null} [input.durationMinutes]
 * @param {string} [input.address]
 * @param {string} [input.notes]
 * @returns {{ title: string, startDate: Date, endDate: Date, location?: string, notes?: string } | null}
 */
export function buildPhoneCalendarEvent({
  customerName,
  serviceName,
  scheduledDate,
  startTime,
  durationMinutes,
  address,
  notes,
}) {
  const startMs = parseBookingStartLocalMs(scheduledDate, startTime);
  if (!Number.isFinite(startMs)) {
    return null;
  }

  const minutes = Number(durationMinutes);
  const duration = Number.isFinite(minutes) && minutes > 0 ? minutes : DEFAULT_DURATION_MINUTES;
  const name = usableLabel(customerName, i18n.t('common.walkInCustomer'));
  const service = usableLabel(serviceName, i18n.t('common.detailPackage'));
  const location = String(address ?? '').trim();
  const visitNotes = String(notes ?? '').trim();
  const title = service || name || i18n.t('common.appointment');
  const note = [service && name ? name : '', visitNotes].filter(Boolean).join('\n\n');

  return {
    title,
    startDate: new Date(startMs),
    endDate: new Date(startMs + duration * 60 * 1000),
    ...(location ? { location } : {}),
    ...(note ? { notes: note } : {}),
  };
}

function usableLabel(value, placeholder) {
  const text = String(value ?? '').trim();
  if (!text || text === placeholder) {
    return '';
  }
  return text;
}
