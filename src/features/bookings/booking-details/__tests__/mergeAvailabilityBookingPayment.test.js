import { mergeAvailabilityBookingPayment } from '../utils/mergeAvailabilityBookingPayment';

describe('mergeAvailabilityBookingPayment', () => {
  it('overlays paid online cents and refund fields from GET', () => {
    const merged = mergeAvailabilityBookingPayment(
      {
        id: 'b-1',
        status: 'confirmed',
        payment: { paidOnlineAmountCents: 0, remainingAmountCents: 15000 },
      },
      {
        status: 'confirmed',
        payment: {
          paidOnlineAmountCents: 1000,
          depositResolution: null,
          refundStatus: null,
          refundedAmountCents: 0,
        },
      },
    );

    expect(merged.payment.paidOnlineAmountCents).toBe(1000);
    expect(merged.payment.remainingAmountCents).toBe(15000);
  });
});
