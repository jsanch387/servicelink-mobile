import { patchReviewReply } from '../patchReviewReply';

jest.mock('../../../../lib/stripeMobileCheckoutOrigin', () => ({
  resolveStripeMobileCheckoutOrigin: () => 'https://myservicelink.app',
}));

jest.mock('../../../../lib/productionWebApiHttpsGuard', () => ({
  productionWebApiHttpsGuard: () => null,
}));

const savedReview = {
  id: 'rev-1',
  authorDisplayName: 'Jane D.',
  rating: 5,
  body: 'Great detail',
  createdAt: '2026-11-20T18:00:00.000Z',
  source: 'servicelink',
  ownerReply: {
    body: 'Thanks for coming in!',
    repliedAt: '2026-12-03T03:20:00.000Z',
  },
  isHidden: false,
};

describe('patchReviewReply', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it('PATCHes ownerReplyBody with Bearer auth and no businessId', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: true, review: savedReview }),
    });

    const result = await patchReviewReply('token-1', 'rev-1', '  Thanks for coming in!  ');

    expect(result.ok).toBe(true);
    expect(result.review.ownerReply).toEqual({
      body: 'Thanks for coming in!',
      repliedAt: '2026-12-03T03:20:00.000Z',
    });
    expect(global.fetch).toHaveBeenCalledWith(
      'https://myservicelink.app/api/reviews/rev-1',
      expect.objectContaining({
        method: 'PATCH',
        headers: expect.objectContaining({
          Authorization: 'Bearer token-1',
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify({ ownerReplyBody: 'Thanks for coming in!' }),
      }),
    );
  });

  it('returns the server message when the review is missing', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ success: false, error: 'Review not found' }),
    });

    const result = await patchReviewReply('token-1', 'missing', 'Thanks');

    expect(result.ok).toBe(false);
    expect(result.httpStatus).toBe(404);
    expect(result.userMessage).toBe('Review not found');
  });
});
