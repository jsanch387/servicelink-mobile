import { APP_LANGUAGE_EN, APP_LANGUAGE_ES } from '../constants';
import { stripeTerminalLocale } from '../stripeTerminalLocale';

describe('stripeTerminalLocale', () => {
  it('uses Latin American Spanish for the owner app language', () => {
    expect(stripeTerminalLocale(APP_LANGUAGE_ES)).toBe('es-419');
  });

  it('uses US English otherwise', () => {
    expect(stripeTerminalLocale(APP_LANGUAGE_EN)).toBe('en-US');
    expect(stripeTerminalLocale('fr')).toBe('en-US');
    expect(stripeTerminalLocale(undefined)).toBe('en-US');
  });
});
