import { parseAddonLineItemsFromBooking } from '../../bookings/booking-details/utils/parseAddonLineItemsFromBooking';
import { parseJobDetailsFromBooking } from '../../bookings/booking-details/utils/parseJobDetailsFromBooking';
import { splitBookingServiceName } from '../../../utils/splitBookingServiceName';
import { i18n } from '../../../i18n';
import { presentPaymentsTransactionRow } from './presentPaymentsTransactionRow';
import { translatePaymentsStatusLabel } from './translatePaymentsTransactionCopy';
import { isGenericMultiJobTitle, stripGenericMultiJobLabel } from './splitPaymentsTransactionTitle';

export function isPayoutTransaction(item) {
  return item?.kind === 'payout' || item?.source === 'payout' || item?.tone === 'payout';
}

function cleanService(value) {
  const stripped = stripGenericMultiJobLabel(value);
  if (!stripped || isGenericMultiJobTitle(stripped)) return '';
  const primary = splitBookingServiceName(stripped).primary;
  if (!primary || primary === 'Service' || isGenericMultiJobTitle(primary)) return '';
  return primary;
}

function moneyCents(label) {
  const raw = String(label ?? '').trim();
  if (!raw) return null;
  const negative = /^-/.test(raw) || raw.includes('-');
  const value = Number(raw.replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(value)) return null;
  const cents = Math.round(value * 100);
  return negative ? -Math.abs(cents) : Math.abs(cents);
}

function formatUsd(cents) {
  const sign = cents < 0 ? '-' : '';
  return `${sign}${new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Math.abs(cents) / 100)}`;
}

function heroAmount(label) {
  return String(label ?? '')
    .trim()
    .replace(/^\+\s*/, '');
}

/**
 * Services and add-ons from a booking. One line per service.
 *
 * @param {object | null | undefined} booking
 * @returns {{ name: string; addOns: string[] }[]}
 */
export function visitLinesFromBooking(booking) {
  if (!booking) return [];
  const jobs = parseJobDetailsFromBooking(booking.job_details ?? booking.jobDetails);
  if (jobs.length > 0) {
    return jobs
      .map((job) => ({
        name: cleanService(job.serviceName),
        addOns: (job.addOns ?? []).map((addon) => String(addon?.name ?? '').trim()).filter(Boolean),
      }))
      .filter((line) => line.name || line.addOns.length > 0);
  }

  const name = cleanService(booking.service_name ?? booking.serviceName);
  const addOns = parseAddonLineItemsFromBooking(booking.addon_details ?? booking.addonDetails)
    .map((addon) => String(addon?.name ?? '').trim())
    .filter(Boolean);
  if (!name && addOns.length === 0) return [];
  return [{ name, addOns }];
}

function fallbackLines(item, primary) {
  const name = cleanService(item?.serviceName) || cleanService(primary);
  return name ? [{ name, addOns: [] }] : [];
}

/**
 * Receipt for one transaction. The customer is here, not on the list.
 *
 * @param {import('../constants/paymentsTransactions').PaymentsTransactionItem} item
 * @param {{ name: string; addOns: string[] }[] | null} [visitLines]
 */
export function buildTransactionDetail(item, visitLines = null) {
  const presented = presentPaymentsTransactionRow(item);
  const payout = isPayoutTransaction(item);
  const loaded = Array.isArray(visitLines) && visitLines.length > 0 ? visitLines : null;
  const services = payout ? [] : loaded || fallbackLines(item, presented.primary);
  const amountCents = moneyCents(item?.amountLabel);
  const feeCents = moneyCents(item?.feeLabel);
  const rows = [];
  if (!payout && presented.subtitle) {
    rows.push({ label: i18n.t('payments.paidWith'), value: presented.subtitle });
  }
  if (item?.dateLabel) rows.push({ label: i18n.t('payments.date'), value: item.dateLabel });
  const status = String(item?.statusLabel ?? '').trim();
  if (status && status.toLowerCase() !== 'paid' && item?.tone !== 'out') {
    rows.push({ label: i18n.t('payments.status'), value: translatePaymentsStatusLabel(status) });
  }
  if (feeCents != null && feeCents !== 0) {
    rows.push({ label: i18n.t('payments.stripeFees'), value: formatUsd(-Math.abs(feeCents)) });
  }
  if (amountCents != null) {
    const net = feeCents != null ? amountCents - Math.abs(feeCents) : amountCents;
    rows.push({
      label: payout
        ? i18n.t('payments.paidOut')
        : item?.tone === 'out'
          ? i18n.t('payments.refunded')
          : i18n.t('payments.youReceive'),
      value: formatUsd(payout || item?.tone === 'out' ? amountCents : net),
    });
  }

  return {
    heroAmount: heroAmount(item?.amountLabel),
    caption: payout ? i18n.t('payments.payout') : presented.customer || presented.primary,
    rows,
    services,
  };
}
