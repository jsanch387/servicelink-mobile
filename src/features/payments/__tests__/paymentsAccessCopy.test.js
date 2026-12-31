import { paymentsAccessCopy } from '../constants/paymentsAccessCopy';

describe('paymentsAccessCopy', () => {
  it('avoids upgrade and Pro product language', () => {
    const blob = `${paymentsAccessCopy.title} ${paymentsAccessCopy.subtitle} ${paymentsAccessCopy.cta}`;
    expect(blob).not.toMatch(/upgrade/i);
    expect(blob).not.toMatch(/\bpro\b/i);
    expect(paymentsAccessCopy.cta).toBe('Subscribe on web');
  });
});
