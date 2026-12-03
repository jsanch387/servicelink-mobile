import { patchReviewSettings } from '../patchReviewSettings';

jest.mock('../../../../lib/stripeMobileCheckoutOrigin', () => ({
  resolveStripeMobileCheckoutOrigin: () => 'https://myservicelink.app',
}));

jest.mock('../../../../lib/productionWebApiHttpsGuard', () => ({
  productionWebApiHttpsGuard: () => null,
}));

describe('patchReviewSettings', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it('PATCHes the destination with Bearer auth and no businessId', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: true, reviewRequestDestination: 'google' }),
    });

    const result = await patchReviewSettings('token-1', 'google');

    expect(result).toEqual({
      ok: true,
      settings: { reviewRequestDestination: 'google' },
      httpStatus: 200,
    });
    expect(global.fetch).toHaveBeenCalledWith(
      'https://myservicelink.app/api/reviews/settings',
      expect.objectContaining({
        method: 'PATCH',
        headers: expect.objectContaining({
          Authorization: 'Bearer token-1',
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify({ reviewRequestDestination: 'google' }),
      }),
    );
  });

  it('returns the server message when Google is not connected', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        success: false,
        error: 'Connect Google before sending review requests there.',
      }),
    });

    const result = await patchReviewSettings('token-1', 'google');

    expect(result.ok).toBe(false);
    expect(result.userMessage).toBe('Connect Google before sending review requests there.');
  });

  it('does not call the server for an unknown destination', async () => {
    const result = await patchReviewSettings('token-1', 'other');

    expect(result.ok).toBe(false);
    expect(global.fetch).not.toHaveBeenCalled();
  });
});
