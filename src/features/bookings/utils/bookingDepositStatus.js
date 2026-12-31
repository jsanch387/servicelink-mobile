/**
 * @param {unknown} value
 * @returns {number}
 */
function wholeCents(value) {
  return Math.max(0, Math.round(Number(value) || 0));
}

/**
 * Payment fields from a details `payment` object or a list `booking_payments` embed.
 *
 * @param {Record<string, unknown> | null | undefined} booking
 */
export function readBookingPaymentFields(booking) {
  if (!booking || typeof booking !== 'object') {
    return {
      paymentStatus: '',
      paidOnlineAmountCents: 0,
      requiredOnlineAmountCents: 0,
      remainingAmountCents: 0,
    };
  }
  const nested =
    booking.payment && typeof booking.payment === 'object'
      ? booking.payment
      : Array.isArray(booking.booking_payments)
        ? booking.booking_payments[0]
        : booking.booking_payments;
  const payment = nested && typeof nested === 'object' ? nested : booking;
  return {
    paymentStatus: String(payment.paymentStatus ?? payment.payment_status ?? '')
      .trim()
      .toLowerCase(),
    paidOnlineAmountCents: wholeCents(
      payment.paidOnlineAmountCents ?? payment.paid_online_amount_cents,
    ),
    requiredOnlineAmountCents: wholeCents(
      payment.requiredOnlineAmountCents ?? payment.required_online_amount_cents,
    ),
    remainingAmountCents: wholeCents(
      payment.remainingAmountCents ?? payment.remaining_amount_cents,
    ),
  };
}

/**
 * Unpaid online deposit still required on this visit.
 *
 * @param {Record<string, unknown> | null | undefined} booking
 * @returns {boolean}
 */
export function bookingShowsDepositDue(booking) {
  const payment = readBookingPaymentFields(booking);
  return (
    payment.paidOnlineAmountCents <= 0 &&
    payment.remainingAmountCents > 0 &&
    (payment.paymentStatus === 'awaiting_payment' || payment.requiredOnlineAmountCents > 0)
  );
}
