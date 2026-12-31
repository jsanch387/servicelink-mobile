/**
 * Overlay the web GET payment onto the local booking row so cancel sees a
 * fresh `paidOnlineAmountCents` and aftercare can show refund / keep.
 *
 * @param {Record<string, unknown> | null | undefined} booking
 * @param {{ status?: unknown; payment?: Record<string, unknown> | null } | null | undefined} apiBooking
 * @returns {Record<string, unknown> | null | undefined}
 */
export function mergeAvailabilityBookingPayment(booking, apiBooking) {
  if (!booking || typeof booking !== 'object') return booking;
  if (!apiBooking || typeof apiBooking !== 'object') return booking;

  const apiPayment =
    apiBooking.payment && typeof apiBooking.payment === 'object' ? apiBooking.payment : null;
  const localPayment =
    booking.payment && typeof booking.payment === 'object'
      ? /** @type {Record<string, unknown>} */ (booking.payment)
      : {};

  const nextStatus =
    typeof apiBooking.status === 'string' && apiBooking.status.trim()
      ? apiBooking.status
      : booking.status;

  if (!apiPayment) {
    return nextStatus === booking.status ? booking : { ...booking, status: nextStatus };
  }

  return {
    ...booking,
    status: nextStatus,
    payment: {
      ...localPayment,
      ...(apiPayment.paidOnlineAmountCents != null
        ? { paidOnlineAmountCents: apiPayment.paidOnlineAmountCents }
        : {}),
      ...(apiPayment.requiredOnlineAmountCents != null
        ? { requiredOnlineAmountCents: apiPayment.requiredOnlineAmountCents }
        : {}),
      ...(apiPayment.currency ? { currency: apiPayment.currency } : {}),
      depositResolution:
        apiPayment.depositResolution === 'refunded' || apiPayment.depositResolution === 'kept'
          ? apiPayment.depositResolution
          : (localPayment.depositResolution ?? null),
      refundStatus:
        apiPayment.refundStatus === 'pending' ||
        apiPayment.refundStatus === 'succeeded' ||
        apiPayment.refundStatus === 'failed'
          ? apiPayment.refundStatus
          : (localPayment.refundStatus ?? null),
      refundedAmountCents:
        apiPayment.refundedAmountCents != null
          ? apiPayment.refundedAmountCents
          : (localPayment.refundedAmountCents ?? 0),
    },
  };
}
