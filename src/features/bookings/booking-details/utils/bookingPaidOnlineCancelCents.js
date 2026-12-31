/**
 * Online money already collected on the visit. Cancel needs a refund-or-keep
 * choice only when this is greater than zero.
 *
 * @param {{ paidOnlineAmountCents?: number, paid_online_amount_cents?: number } | null | undefined} payment
 * @returns {number}
 */
export function bookingPaidOnlineCancelCents(payment) {
  if (!payment) return 0;
  return Math.max(
    0,
    Math.round(Number(payment.paidOnlineAmountCents ?? payment.paid_online_amount_cents ?? 0) || 0),
  );
}

/**
 * @param {number} cents
 * @param {string} [currencyLower]
 * @param {string} [language]
 * @returns {string}
 */
/**
 * @param {{ depositResolution?: string | null, refundStatus?: string | null } | null | undefined} payment
 * @returns {'refunded' | 'refundPending' | 'refundFailed' | 'kept' | null}
 */
export function bookingDepositCancelOutcome(payment) {
  if (!payment) return null;
  if (payment.depositResolution === 'kept') return 'kept';
  if (payment.depositResolution !== 'refunded') return null;
  if (payment.refundStatus === 'failed') return 'refundFailed';
  if (payment.refundStatus === 'pending') return 'refundPending';
  return 'refunded';
}

export function formatBookingCancelAmount(cents, currencyLower = 'usd', language = 'en') {
  const safe = Math.max(0, Math.round(Number(cents) || 0));
  const code =
    String(currencyLower ?? 'usd')
      .trim()
      .toUpperCase() || 'USD';
  try {
    return new Intl.NumberFormat(language, {
      style: 'currency',
      currency: code,
      maximumFractionDigits: 2,
    }).format(safe / 100);
  } catch {
    return new Intl.NumberFormat(language, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(safe / 100);
  }
}
