import { formatAddonDurationMinutes } from '../../../components/ui/durationTime';
import { appDateLocale, formatClock12h, i18n } from '../../../i18n';
import { formatHumanReadableCalendarDate } from '../../customers/maintenance-invite/utils/formatPreferredDateDisplay';

function notSetLabel() {
  return i18n.t('maintenance.notSetYet');
}

/**
 * @param {string | null | undefined} anchorDate
 * @returns {boolean}
 */
export function maintenanceAnchorDateIsPlaceholder(anchorDate) {
  const date = String(anchorDate ?? '').trim();
  return !date || date.startsWith('0001') || date.startsWith('1970');
}

/**
 * @param {number | null | undefined} cents
 * @returns {string}
 */
export function formatMaintenancePrice(cents) {
  const value = Number(cents ?? 0);
  if (!Number.isFinite(value) || value <= 0) {
    return '—';
  }
  return `$${Math.round(value / 100).toLocaleString(appDateLocale(i18n.language))}`;
}

/**
 * @param {number | null | undefined} minutes
 * @returns {string}
 */
export function formatMaintenanceDuration(minutes) {
  const value = Number(minutes ?? 0);
  if (!Number.isFinite(value) || value <= 0) {
    return '—';
  }
  return formatAddonDurationMinutes(value);
}

/**
 * @param {string | null | undefined} anchorTime
 * @returns {string}
 */
export function formatMaintenanceAnchorTime12h(anchorTime) {
  const timeRaw = String(anchorTime ?? '').trim();
  const timeMatch = /^(\d{1,2}):(\d{2})/.exec(timeRaw);
  if (!timeMatch) {
    return '';
  }
  return formatClock12h(Number(timeMatch[1]), timeMatch[2]);
}

/**
 * @param {string | null | undefined} anchorDate
 * @returns {string}
 */
export function formatMaintenanceAnchorDate(anchorDate) {
  if (maintenanceAnchorDateIsPlaceholder(anchorDate)) {
    return notSetLabel();
  }
  const formatted = formatHumanReadableCalendarDate(anchorDate);
  return formatted || notSetLabel();
}

/**
 * @param {string | null | undefined} anchorDate
 * @param {string | null | undefined} anchorTime
 * @returns {string}
 */
export function formatMaintenanceAnchorTime(anchorDate, anchorTime) {
  if (maintenanceAnchorDateIsPlaceholder(anchorDate)) {
    return notSetLabel();
  }
  const formatted = formatMaintenanceAnchorTime12h(anchorTime);
  return formatted || notSetLabel();
}

/**
 * @param {string | null | undefined} anchorDate
 * @param {string | null | undefined} anchorTime
 * @returns {string}
 */
export function formatMaintenanceAnchor(anchorDate, anchorTime) {
  const dateLabel = formatMaintenanceAnchorDate(anchorDate);
  if (dateLabel === notSetLabel()) {
    return notSetLabel();
  }
  const timeLabel = formatMaintenanceAnchorTime(anchorDate, anchorTime);
  if (timeLabel === notSetLabel()) {
    return dateLabel;
  }
  return `${dateLabel} · ${timeLabel}`;
}
