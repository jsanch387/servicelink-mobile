import { fetchAssistantToday } from '../fetchAssistantToday';

jest.mock('../../../../lib/stripeMobileCheckoutOrigin', () => ({
  resolveStripeMobileCheckoutOrigin: () => 'https://app.example.com',
}));

const todayPayload = {
  success: true,
  today: {
    brief: { review: 'Jane hasn’t left a review yet.', checkIn: null },
    reviews: [
      {
        id: 'cust-1:review_followup',
        customerId: 'cust-1',
        name: 'Jane Doe',
        detail: 'No review yet. It’s been 5 days.',
        body: 'Thanks again.',
        days: 5,
        visitDate: 'Nov 4',
      },
    ],
    checkIns: [],
  },
  usage: { yearMonth: '2026-11', sent: 3, limit: 30, remaining: 27 },
};

describe('fetchAssistantToday', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it('loads reviews and check-ins with the signed-in token', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => todayPayload,
    });

    const result = await fetchAssistantToday('token-1');

    expect(global.fetch).toHaveBeenCalledWith('https://app.example.com/api/assistant/today', {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: 'Bearer token-1',
      },
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.today.reviews).toHaveLength(1);
    expect(result.today.checkIns).toEqual([]);
    expect(result.usage.remaining).toBe(27);
  });

  it('treats empty lists as a successful today', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        today: { reviews: [], checkIns: [] },
        usage: null,
      }),
    });

    const result = await fetchAssistantToday('token-1');

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.today.reviews).toEqual([]);
    expect(result.today.checkIns).toEqual([]);
  });

  it('returns the server sentence when the session is rejected', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ success: false, error: 'Sign in again.' }),
    });

    const result = await fetchAssistantToday('token-1');

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.httpStatus).toBe(401);
    expect(result.userMessage).toBe('Sign in again.');
  });

  it('returns a permission message when the shop cannot be read', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({ success: false, error: 'No permission.' }),
    });

    const result = await fetchAssistantToday('token-1');

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.httpStatus).toBe(403);
    expect(result.userMessage).toBe('No permission.');
  });

  it('treats success false as a failure', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: false, error: 'Failed to load assistant' }),
    });

    const result = await fetchAssistantToday('token-1');

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.userMessage).toBe('Failed to load assistant');
  });

  it('asks the owner to sign in when there is no token', async () => {
    const result = await fetchAssistantToday('');

    expect(global.fetch).not.toHaveBeenCalled();
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.httpStatus).toBe(401);
    expect(result.userMessage).toBe('Sign in again to use the assistant.');
  });
});
