import { readAssistantStreamLine, toAssistantUiMessages } from '../assistantChatStream';
import { mapAssistantChatError } from '../mapAssistantChatError';

describe('assistant chat contract', () => {
  it('sends the thread as UI messages', () => {
    expect(
      toAssistantUiMessages([
        { id: 'usr-1', role: 'user', text: 'How much did I make last month?' },
        { id: 'ast-1', role: 'assistant', text: 'You made $80.' },
      ]),
    ).toEqual([
      {
        id: 'usr-1',
        role: 'user',
        parts: [{ type: 'text', text: 'How much did I make last month?' }],
      },
      {
        id: 'ast-1',
        role: 'assistant',
        parts: [{ type: 'text', text: 'You made $80.' }],
      },
    ]);
  });

  it('reads text deltas from the UI message stream', () => {
    expect(readAssistantStreamLine('data: {"type":"text-delta","delta":"You made "}')).toEqual({
      delta: 'You made ',
      errorText: '',
    });
    expect(readAssistantStreamLine('data: {"type":"text-delta","delta":"$80."}')).toEqual({
      delta: '$80.',
      errorText: '',
    });
    expect(readAssistantStreamLine('data: [DONE]')).toEqual({ delta: '', errorText: '' });
  });

  it('maps pro, limit, and rate-limit responses', () => {
    expect(mapAssistantChatError(403, { code: 'pro_required', error: 'Upgrade' })).toMatchObject({
      proRequired: true,
    });
    expect(mapAssistantChatError(429, { code: 'chat_limit_reached' })).toMatchObject({
      disableSend: true,
      userMessage: "You've used all Ask questions for this month.",
    });
    expect(mapAssistantChatError(429, { code: 'rate_limited' }).userMessage).toBe(
      'Try again in a few minutes.',
    );
    expect(mapAssistantChatError(401, {}).userMessage).toBe('Sign in again to use the assistant.');
  });
});
