import { bookingShowsDepositDue } from '../utils/bookingDepositStatus';

describe('bookingShowsDepositDue', () => {
  it('is true when a required deposit is unpaid', () => {
    expect(
      bookingShowsDepositDue({
        payment: {
          paidOnlineAmountCents: 0,
          requiredOnlineAmountCents: 2500,
          remainingAmountCents: 8500,
        },
      }),
    ).toBe(true);
  });

  it('reads list embed snake_case fields', () => {
    expect(
      bookingShowsDepositDue({
        booking_payments: [
          {
            payment_status: 'awaiting_payment',
            paid_online_amount_cents: 0,
            required_online_amount_cents: 1000,
            remaining_amount_cents: 15000,
          },
        ],
      }),
    ).toBe(true);
  });

  it('is false after the deposit is collected', () => {
    expect(
      bookingShowsDepositDue({
        payment: {
          paidOnlineAmountCents: 2500,
          requiredOnlineAmountCents: 2500,
          remainingAmountCents: 6000,
        },
      }),
    ).toBe(false);
  });

  it('is false for a pay-in-person visit with nothing collected online', () => {
    expect(
      bookingShowsDepositDue({
        payment: {
          paymentStatus: 'unpaid',
          paidOnlineAmountCents: 0,
          requiredOnlineAmountCents: 0,
          remainingAmountCents: 8500,
        },
      }),
    ).toBe(false);
  });
});
