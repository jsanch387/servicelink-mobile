import { TAP_TO_PAY_READINESS_PATH, fetchTapToPayReadiness } from '../api/fetchTapToPayReadiness';

jest.mock('../../../lib/stripeMobileCheckoutOrigin', () => ({
  resolveStripeMobileCheckoutOrigin: () => 'https://app.example.com',
}));

jest.mock('../../../lib/productionWebApiHttpsGuard', () => ({
  productionWebApiHttpsGuard: () => null,
}));

describe('fetchTapToPayReadiness', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it('reads shop readiness without payment secrets', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        ready: true,
        stripeAccountId: 'acct_shop',
        terminalLocationId: 'tml_shop',
        merchantDisplayName: 'Acme Detail',
        secret: 'pst_should_not_surface',
        clientSecret: 'pi_secret',
      }),
    });

    const result = await fetchTapToPayReadiness('token');

    expect(global.fetch).toHaveBeenCalledWith(
      `https://app.example.com${TAP_TO_PAY_READINESS_PATH}`,
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Authorization: 'Bearer token',
          Accept: 'application/json',
        }),
      }),
    );
    expect(result).toEqual({
      ok: true,
      ready: true,
      stripeAccountId: 'acct_shop',
      terminalLocationId: 'tml_shop',
      merchantDisplayName: 'Acme Detail',
    });
    expect(result).not.toHaveProperty('secret');
    expect(result).not.toHaveProperty('clientSecret');
  });

  it('treats a shop that is not ready as not collectable', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        ready: false,
        stripeAccountId: 'acct_shop',
        terminalLocationId: null,
        merchantDisplayName: 'Acme Detail',
      }),
    });

    const result = await fetchTapToPayReadiness('token');

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.ready).toBe(false);
      expect(result.terminalLocationId).toBeNull();
    }
  });

  it('rejects outsiders and missing sessions', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ success: false, error: 'Business profile not found' }),
    });

    const rejected = await fetchTapToPayReadiness('token');
    expect(rejected.ok).toBe(false);
    if (!rejected.ok) {
      expect(rejected.httpStatus).toBe(404);
      expect(rejected.error.message).toBe('Business profile not found');
    }

    const signedOut = await fetchTapToPayReadiness(null);
    expect(signedOut.ok).toBe(false);
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });
});
