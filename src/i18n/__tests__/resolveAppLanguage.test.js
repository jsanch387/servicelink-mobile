import { APP_LANGUAGE_EN, APP_LANGUAGE_ES } from '../constants';
import { languageFromDeviceLocales, resolveAppLanguage } from '../resolveAppLanguage';

describe('languageFromDeviceLocales', () => {
  it('maps Spanish device language to es', () => {
    expect(languageFromDeviceLocales([{ languageCode: 'es' }])).toBe(APP_LANGUAGE_ES);
    expect(languageFromDeviceLocales([{ languageCode: 'ES' }])).toBe(APP_LANGUAGE_ES);
  });

  it('maps anything else to English', () => {
    expect(languageFromDeviceLocales([{ languageCode: 'en' }])).toBe(APP_LANGUAGE_EN);
    expect(languageFromDeviceLocales([{ languageCode: 'fr' }])).toBe(APP_LANGUAGE_EN);
    expect(languageFromDeviceLocales([])).toBe(APP_LANGUAGE_EN);
    expect(languageFromDeviceLocales(undefined)).toBe(APP_LANGUAGE_EN);
  });
});

describe('resolveAppLanguage', () => {
  it('stays English while the in-app switch is off', () => {
    expect(
      resolveAppLanguage({
        storedLanguage: APP_LANGUAGE_ES,
        deviceLocales: [{ languageCode: 'es' }],
        switchEnabled: false,
      }),
    ).toBe(APP_LANGUAGE_EN);
  });

  it('prefers a stored language when switching is on', () => {
    expect(
      resolveAppLanguage({
        storedLanguage: APP_LANGUAGE_ES,
        deviceLocales: [{ languageCode: 'en' }],
        switchEnabled: true,
      }),
    ).toBe(APP_LANGUAGE_ES);
  });

  it('falls back to the device when nothing is stored', () => {
    expect(
      resolveAppLanguage({
        storedLanguage: null,
        deviceLocales: [{ languageCode: 'es' }],
        switchEnabled: true,
      }),
    ).toBe(APP_LANGUAGE_ES);
  });
});
