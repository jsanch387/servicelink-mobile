import { spendChatQuestionUsage } from '../spendChatQuestionUsage';

describe('spendChatQuestionUsage', () => {
  it('drops one question immediately', () => {
    expect(
      spendChatQuestionUsage({ yearMonth: '2026-12', used: 12, limit: 30, remaining: 18 }),
    ).toEqual({ yearMonth: '2026-12', used: 13, limit: 30, remaining: 17 });
  });

  it('stops at zero and does not spend past the monthly limit', () => {
    expect(spendChatQuestionUsage({ used: 30, limit: 30, remaining: 0 })).toEqual({
      used: 30,
      limit: 30,
      remaining: 0,
    });
  });

  it('leaves an unknown meter alone', () => {
    expect(spendChatQuestionUsage(null)).toBeNull();
    expect(spendChatQuestionUsage({ limit: 30 })).toEqual({ limit: 30 });
  });
});
