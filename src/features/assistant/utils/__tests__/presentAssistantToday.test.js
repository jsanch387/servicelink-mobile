import { presentAssistantToday } from '../presentAssistantToday';

describe('presentAssistantToday', () => {
  it('counts each due list without inventing people', () => {
    const presented = presentAssistantToday({
      reviews: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
      checkIns: [{ id: 'd' }, { id: 'e' }, { id: 'f' }, { id: 'g' }, { id: 'h' }],
    });

    expect(presented.intro).toBe('Two things need your attention.');
    expect(presented.actions.map((action) => action.headline)).toEqual([
      '3 customers',
      '5 customers',
    ]);
    expect(presented.actions.map((action) => action.detail)).toEqual([
      "haven't left a review",
      'last booked 90+ days ago',
    ]);
  });

  it('uses the singular when one customer is due', () => {
    const presented = presentAssistantToday({
      reviews: [{ id: 'a' }],
      checkIns: [],
    });

    expect(presented.intro).toBe('One thing needs your attention.');
    expect(presented.actions).toEqual([
      expect.objectContaining({
        id: 'ask-reviews',
        headline: '1 customer',
        action: 'Send a message',
      }),
    ]);
  });

  it('shows an empty day when both lists are empty', () => {
    const presented = presentAssistantToday({ reviews: [], checkIns: [] });

    expect(presented.intro).toBe('Nothing needs your attention.');
    expect(presented.actions).toEqual([]);
  });
});
