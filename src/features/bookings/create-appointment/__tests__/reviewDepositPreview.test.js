import {
  buildReviewDepositPreview,
  previewDepositCents,
  resolveReviewDepositLockReason,
} from '../utils/reviewDepositPreview';

describe('previewDepositCents', () => {
  it('uses the fixed shop amount in cents', () => {
    expect(
      previewDepositCents({
        visitTotalCents: 8691,
        depositType: 'fixed',
        depositValue: 5000,
      }),
    ).toBe(5000);
  });

  it('takes a percent of the visit total after sale and tax', () => {
    expect(
      previewDepositCents({
        visitTotalCents: 8691,
        depositType: 'percent',
        depositValue: 25,
      }),
    ).toBe(2173);
  });

  it('caps the deposit at the visit total', () => {
    expect(
      previewDepositCents({
        visitTotalCents: 2000,
        depositType: 'fixed',
        depositValue: 5000,
      }),
    ).toBe(2000);
  });
});

describe('resolveReviewDepositLockReason', () => {
  const ready = {
    hasProAccess: true,
    paymentsEnabled: true,
    stripeReady: true,
    depositsEnabled: true,
    depositValue: 5000,
    previewCents: 5000,
  };

  it('locks in the same order as web', () => {
    expect(resolveReviewDepositLockReason({ ...ready, hasProAccess: false })).toBe('pro');
    expect(resolveReviewDepositLockReason({ ...ready, paymentsEnabled: false })).toBe('payments');
    expect(resolveReviewDepositLockReason({ ...ready, stripeReady: false })).toBe('payments');
    expect(resolveReviewDepositLockReason({ ...ready, depositsEnabled: false })).toBe(
      'depositsOff',
    );
    expect(resolveReviewDepositLockReason({ ...ready, depositValue: 0 })).toBe('amountMissing');
    expect(resolveReviewDepositLockReason({ ...ready, previewCents: 25 })).toBe('minAmount');
    expect(resolveReviewDepositLockReason(ready)).toBeNull();
  });
});

describe('buildReviewDepositPreview', () => {
  const ready = {
    visitTotalCents: 8500,
    hasProAccess: true,
    paymentsEnabled: true,
    stripeReady: true,
    depositsEnabled: true,
    depositType: 'fixed',
    depositValue: 2500,
    settingsReady: true,
  };

  it('hides the toggle for membership visits and $0 totals', () => {
    expect(buildReviewDepositPreview({ ...ready, isMembershipVisit: true }).visible).toBe(false);
    expect(buildReviewDepositPreview({ ...ready, visitTotalCents: 0 }).visible).toBe(false);
  });

  it('lets the owner turn the toggle on when deposits are ready', () => {
    expect(buildReviewDepositPreview(ready)).toEqual({
      visible: true,
      canEnable: true,
      lockReason: null,
      previewCents: 2500,
    });
  });
});
