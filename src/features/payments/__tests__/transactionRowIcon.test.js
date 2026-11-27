import { transactionRowIcon } from '../utils/transactionRowIcon';

describe('transactionRowIcon', () => {
  it('uses a repeat mark for a subscription charge paid by card', () => {
    expect(
      transactionRowIcon({
        title: 'Subscription update',
        source: 'other',
        methodLabel: 'Card',
        subtitle: 'Card',
      }),
    ).toEqual({ icon: 'repeat' });
  });

  it('uses a card for an unclassified card charge', () => {
    expect(
      transactionRowIcon({
        title: 'Adjustment',
        source: 'other',
        methodLabel: 'Card',
      }),
    ).toEqual({ icon: 'card' });
  });

  it('keeps a phone for tap to pay', () => {
    expect(transactionRowIcon({ source: 'tap_to_pay', title: 'Lights' })).toEqual({
      icon: 'phone-portrait',
    });
  });
});
