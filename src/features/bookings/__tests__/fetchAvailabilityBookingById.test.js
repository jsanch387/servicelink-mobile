import { fetchAvailabilityBookingById } from '../api/fetchAvailabilityBookingById';

jest.mock('../../../lib/stripeMobileCheckoutOrigin', () => ({
  resolveStripeMobileCheckoutOrigin: () => 'https://app.example.com',
}));

jest.mock('../../../lib/productionWebApiHttpsGuard', () => ({
  productionWebApiHttpsGuard: () => null,
}));

describe('fetchAvailabilityBookingById', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it('GETs one booking with Bearer auth', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        data: {
          id: 'booking-1',
          status: 'confirmed',
          payment: { paidOnlineAmountCents: 1000, currency: 'usd' },
        },
      }),
    });

    const result = await fetchAvailabilityBookingById('token-1', 'booking-1');

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.booking.payment.paidOnlineAmountCents).toBe(1000);
    }
    expect(global.fetch).toHaveBeenCalledWith(
      'https://app.example.com/api/availability/bookings/booking-1',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Authorization: 'Bearer token-1',
        }),
      }),
    );
  });
});
