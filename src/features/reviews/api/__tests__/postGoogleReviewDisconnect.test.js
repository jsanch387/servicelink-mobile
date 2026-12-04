import { postGoogleReviewDisconnect } from '../postGoogleReviewDisconnect';

jest.mock('../../../../lib/stripeMobileCheckoutOrigin', () => ({
  resolveStripeMobileCheckoutOrigin: () => 'https://myservicelink.app',
}));

jest.mock('../../../../lib/productionWebApiHttpsGuard', () => ({
  productionWebApiHttpsGuard: () => null,
}));

describe('postGoogleReviewDisconnect', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it('POSTs with Bearer auth and no businessId', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: true }),
    });

    const result = await postGoogleReviewDisconnect('token-1');

    expect(result).toEqual({ ok: true });
    expect(global.fetch).toHaveBeenCalledWith(
      'https://myservicelink.app/api/reviews/google/disconnect',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer token-1',
        }),
      }),
    );
    expect(global.fetch.mock.calls[0][1].body).toBeUndefined();
  });

  it('returns the server message when disconnect fails', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ success: false, error: 'Could not clear imported Google reviews.' }),
    });

    const result = await postGoogleReviewDisconnect('token-1');

    expect(result.ok).toBe(false);
    expect(result.userMessage).toBe('Could not clear imported Google reviews.');
  });
});
