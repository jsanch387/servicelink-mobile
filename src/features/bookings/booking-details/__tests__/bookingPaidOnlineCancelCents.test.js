import {
  bookingDepositCancelOutcome,
  bookingPaidOnlineCancelCents,
  formatBookingCancelAmount,
} from '../utils/bookingPaidOnlineCancelCents';

describe('bookingPaidOnlineCancelCents', () => {
  it('reads camelCase and snake_case paid amounts', () => {
    expect(bookingPaidOnlineCancelCents({ paidOnlineAmountCents: 2500 })).toBe(2500);
    expect(bookingPaidOnlineCancelCents({ paid_online_amount_cents: 1800 })).toBe(1800);
  });

  it('returns 0 when nothing was collected', () => {
    expect(bookingPaidOnlineCancelCents(null)).toBe(0);
    expect(bookingPaidOnlineCancelCents({ paidOnlineAmountCents: 0 })).toBe(0);
  });
});

describe('bookingDepositCancelOutcome', () => {
  it('maps kept and refund statuses', () => {
    expect(bookingDepositCancelOutcome({ depositResolution: 'kept' })).toBe('kept');
    expect(
      bookingDepositCancelOutcome({ depositResolution: 'refunded', refundStatus: 'pending' }),
    ).toBe('refundPending');
    expect(
      bookingDepositCancelOutcome({ depositResolution: 'refunded', refundStatus: 'failed' }),
    ).toBe('refundFailed');
    expect(bookingDepositCancelOutcome({ depositResolution: 'refunded' })).toBe('refunded');
  });
});

describe('formatBookingCancelAmount', () => {
  it('formats cents as currency', () => {
    expect(formatBookingCancelAmount(2500, 'usd', 'en-US')).toBe('$25.00');
  });
});
