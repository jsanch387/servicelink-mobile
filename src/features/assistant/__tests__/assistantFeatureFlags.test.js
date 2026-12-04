import { canSeeAssistant } from '../constants/assistantFeatureFlags';

describe('canSeeAssistant', () => {
  it('allows the beta login only', () => {
    expect(canSeeAssistant('jesuss387@gmail.com')).toBe(true);
    expect(canSeeAssistant('Jesuss387@gmail.com')).toBe(true);
    expect(canSeeAssistant('owner@shop.com')).toBe(false);
    expect(canSeeAssistant('')).toBe(false);
    expect(canSeeAssistant(null)).toBe(false);
  });
});
