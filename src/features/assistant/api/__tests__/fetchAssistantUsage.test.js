import { fetchAssistantUsage } from '../fetchAssistantUsage';

jest.mock('../../../../lib/stripeMobileCheckoutOrigin', () => ({
  resolveStripeMobileCheckoutOrigin: () => 'https://app.example.com',
}));

const usagePayload = {
  success: true,
  usage: { yearMonth: '2026-12', sent: 4, limit: 30, remaining: 26 },
  chat: { yearMonth: '2026-12', used: 12, limit: 30, remaining: 18 },
};

describe('fetchAssistantUsage', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it('loads text and Ask meters with the signed-in token', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => usagePayload,
    });

    const result = await fetchAssistantUsage('token-1');

    expect(global.fetch).toHaveBeenCalledWith('https://app.example.com/api/assistant/usage', {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: 'Bearer token-1',
      },
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.usage).toEqual({
      yearMonth: '2026-12',
      sent: 4,
      limit: 30,
      remaining: 26,
    });
    expect(result.chat).toEqual({
      yearMonth: '2026-12',
      used: 12,
      limit: 30,
      remaining: 18,
    });
  });

  it('keeps question counts off the text meter', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => usagePayload,
    });

    const result = await fetchAssistantUsage('token-1');

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.usage.sent).toBe(4);
    expect(result.chat.used).toBe(12);
    expect(result.usage).not.toHaveProperty('used');
  });

  it('hides Ask when a success body has no chat object', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        usage: { yearMonth: '2026-12', sent: 0, limit: 30, remaining: 30 },
      }),
    });

    const result = await fetchAssistantUsage('token-1');

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.chat).toBeNull();
    expect(result.usage.remaining).toBe(30);
  });

  it('does not read chat from an error body', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({
        success: false,
        error: 'Sign in again.',
        chat: { used: 1, limit: 30, remaining: 29 },
      }),
    });

    const result = await fetchAssistantUsage('token-1');

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.httpStatus).toBe(401);
    expect(result.userMessage).toBe('Sign in again.');
    expect(result).not.toHaveProperty('chat');
  });

  it('returns a permission message when the shop cannot be read', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({ success: false, error: 'No permission.' }),
    });

    const result = await fetchAssistantUsage('token-1');

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.httpStatus).toBe(403);
    expect(result.userMessage).toBe('No permission.');
  });

  it('asks the owner to sign in when there is no token', async () => {
    const result = await fetchAssistantUsage('');

    expect(global.fetch).not.toHaveBeenCalled();
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.httpStatus).toBe(401);
    expect(result.userMessage).toBe('Sign in again to use the assistant.');
  });
});
