import {
  assistantSendCap,
  assistantSendResultMessage,
  assistantSelectionCapMessage,
  defaultAssistantSelection,
  toAssistantSendItems,
} from '../assistantSend';

const people = Array.from({ length: 12 }, (_, index) => ({
  id: `id-${index}`,
  customerId: `cust-${index}`,
  bookingId: index % 2 === 0 ? `book-${index}` : null,
}));

describe('assistant send selection', () => {
  it('starts with ten when the month still has room', () => {
    expect(defaultAssistantSelection(people, { remaining: 27 })).toEqual(
      people.slice(0, 10).map((person) => person.id),
    );
    expect(assistantSendCap({ remaining: 27 })).toBe(10);
    expect(assistantSelectionCapMessage(10)).toBe('Send up to 10 texts at a time.');
    expect(assistantSelectionCapMessage(0, { limit: 30 })).toBe('Monthly text limit reached (30).');
  });

  it('stops at the texts still left this month', () => {
    expect(assistantSendCap({ remaining: 4 })).toBe(4);
    expect(defaultAssistantSelection(people, { remaining: 4 })).toHaveLength(4);
    expect(assistantSendCap({ remaining: 0 })).toBe(0);
  });

  it("sends each person's server body unchanged", () => {
    const picked = [
      { ...people[0], body: 'Thanks. [review link]' },
      { ...people[1], body: 'Come back soon.' },
    ];
    expect(
      toAssistantSendItems({
        people: picked,
        subject: 'review_followup',
      }),
    ).toEqual([
      {
        customerId: 'cust-0',
        bookingId: 'book-0',
        subject: 'review_followup',
        body: 'Thanks. [review link]',
      },
      {
        customerId: 'cust-1',
        bookingId: null,
        subject: 'review_followup',
        body: 'Come back soon.',
      },
    ]);
  });

  it('describes a partial batch and the people still waiting', () => {
    expect(
      assistantSendResultMessage({
        results: [
          { ok: true, name: 'Jane' },
          { ok: false, name: 'Jordan', reason: 'no_phone' },
        ],
        backlogLeft: true,
      }),
    ).toBe(
      'Sent 1 text. Jordan is missing a phone number. Others are still here if you want another batch.',
    );
  });
});
