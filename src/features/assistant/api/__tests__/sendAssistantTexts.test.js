import { sendAssistantTexts } from '../sendAssistantTexts';

jest.mock('../../../../lib/stripeMobileCheckoutOrigin', () => ({
  resolveStripeMobileCheckoutOrigin: () => 'https://app.example.com',
}));

const items = [
  {
    customerId: 'cust-1',
    bookingId: 'book-1',
    subject: 'review_followup',
    body: 'Thanks. [review link]',
  },
];

describe('sendAssistantTexts', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it('posts the checked items with the signed-in token', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        recorded: 1,
        usage: { sent: 4, limit: 30, remaining: 26 },
        results: [{ customerId: 'cust-1', subject: 'review_followup', ok: true }],
      }),
    });

    const result = await sendAssistantTexts({ accessToken: 'token-1', items });

    expect(global.fetch).toHaveBeenCalledWith('https://app.example.com/api/assistant/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: 'Bearer token-1',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ items }),
    });
    expect(result).toMatchObject({ ok: true, recorded: 1, usage: { remaining: 26 } });
  });

  it('keeps a partial success as success', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        recorded: 1,
        usage: { sent: 4, limit: 30, remaining: 26 },
        results: [
          { customerId: 'cust-1', ok: true },
          { customerId: 'cust-2', ok: false, reason: 'no_phone' },
        ],
      }),
    });

    const result = await sendAssistantTexts({
      accessToken: 'token-1',
      items: [...items, { ...items[0], customerId: 'cust-2', bookingId: null }],
    });

    expect(result.ok).toBe(true);
    expect(result.results).toHaveLength(2);
  });

  it('reports the monthly limit without throwing', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({
        success: false,
        code: 'limit_reached',
        error: 'Monthly Assistant text limit reached',
        usage: { sent: 30, limit: 30, remaining: 0 },
      }),
    });

    const result = await sendAssistantTexts({ accessToken: 'token-1', items });

    expect(result.ok).toBe(false);
    expect(result.limitReached).toBe(true);
    expect(result.usage.remaining).toBe(0);
    expect(result.userMessage).toBe('Monthly text limit reached (30).');
  });

  it('marks Pro as an upgrade, not a failed text', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({ success: false, code: 'pro_required', error: 'Upgrade' }),
    });

    const result = await sendAssistantTexts({ accessToken: 'token-1', items });

    expect(result.proRequired).toBe(true);
    expect(result.userMessage).toBe('');
  });
});
