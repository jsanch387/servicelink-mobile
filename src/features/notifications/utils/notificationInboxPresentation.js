import { appDateLocale, i18n } from '../../../i18n';
import {
  isJobAssignmentNotification,
  notificationMinimalDisplayTitle,
} from './notificationMinimalTitle';
import { assignmentNotificationSubtitle, notificationSubtitle } from './notificationSubtitle';

/**
 * @param {string} isoString
 */
export function formatNotificationRelativeTime(isoString) {
  const t = new Date(isoString).getTime();
  if (Number.isNaN(t)) {
    return '';
  }
  const diffSec = Math.floor((Date.now() - t) / 1000);
  if (diffSec < 45) {
    return i18n.t('inbox.now');
  }
  const min = Math.floor(diffSec / 60);
  if (min < 60) {
    return i18n.t('common.relativeMinutes', { count: min });
  }
  const hr = Math.floor(min / 60);
  if (hr < 24) {
    return i18n.t('common.relativeHours', { count: hr });
  }
  const days = Math.floor(hr / 24);
  if (days < 7) {
    return i18n.t('common.relativeDays', { count: days });
  }
  return new Date(isoString).toLocaleDateString(appDateLocale(i18n.language), {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * @param {string | undefined} type
 * @param {string | undefined} referenceType
 * @returns {'booking' | 'payment' | 'quote'}
 */
export function notificationInboxIconCategory(type, referenceType) {
  const blob = `${type ?? ''} ${referenceType ?? ''}`.toLowerCase();
  if (
    blob.includes('payment') ||
    blob.includes('payout') ||
    blob.includes('deposit') ||
    blob.includes('refund') ||
    blob.includes('invoice')
  ) {
    return 'payment';
  }
  if (blob.includes('quote')) {
    return 'quote';
  }
  return 'booking';
}

/**
 * Inbox second line for an invoice-paid row. The server body is "{customer} · {amount}" or the amount.
 *
 * @param {string | null | undefined} body
 */
function invoicePaidInboxSubtitle(body) {
  const line = String(body ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!line) return null;
  const max = 52;
  if (line.length <= max) return line;
  return `${line.slice(0, max - 1)}…`;
}

/**
 * @param {{
 *   id: string;
 *   type: string;
 *   reference_type: string;
 *   reference_id: string;
 *   title: string;
 *   body: string | null;
 *   read: boolean;
 *   created_at: string;
 *   metadata?: Record<string, unknown> | null;
 * }} row
 */
export function mapNotificationRowToInboxItem(row) {
  const displayTitle = notificationMinimalDisplayTitle(row.type, row.reference_type, row.title);
  const invoicePaid =
    String(row.type ?? '')
      .trim()
      .toLowerCase() === 'customer_invoice_paid';
  const subtitle = invoicePaid
    ? invoicePaidInboxSubtitle(row.body)
    : isJobAssignmentNotification(row.type, row.reference_type, row.title)
      ? assignmentNotificationSubtitle(row.metadata, row.body)
      : notificationSubtitle(row.metadata, row.title, displayTitle, row.body);
  return {
    id: row.id,
    type: notificationInboxIconCategory(row.type, row.reference_type),
    displayTitle,
    subtitle,
    title: row.title?.trim() || 'Update',
    body: row.body ?? '',
    time: formatNotificationRelativeTime(row.created_at),
    /** ISO timestamp for day bucketing in Recent (local calendar). */
    createdAt: row.created_at,
    unread: !row.read,
    referenceType: row.reference_type,
    referenceId: row.reference_id,
    metadata: row.metadata ?? null,
  };
}
