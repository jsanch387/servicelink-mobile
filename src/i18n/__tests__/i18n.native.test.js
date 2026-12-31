import { APP_LANGUAGE_EN, APP_LANGUAGE_ES } from '../constants';
import { i18n } from '../i18n';
import en from '../locales/en.json';
import es from '../locales/es.json';
import nativeEn from '../native/en.json';
import nativeEs from '../native/es.json';
import storeEn from '../store-listing/en.json';
import storeEs from '../store-listing/es.json';
import { stripeTerminalLocale } from '../stripeTerminalLocale';

function collectKeys(value, prefix = '') {
  if (value == null || typeof value !== 'object' || Array.isArray(value)) {
    return prefix ? [prefix] : [];
  }
  return Object.keys(value).flatMap((key) =>
    collectKeys(value[key], prefix ? `${prefix}.${key}` : key),
  );
}

describe('native and store catalog', () => {
  afterEach(async () => {
    await i18n.changeLanguage(APP_LANGUAGE_EN);
  });

  it('keeps English and Spanish app catalog keys in sync', () => {
    expect(collectKeys(es).sort()).toEqual(collectKeys(en).sort());
  });

  it('keeps native permission files in sync', () => {
    expect(collectKeys(nativeEs).sort()).toEqual(collectKeys(nativeEn).sort());
  });

  it('translates the iPhone calendar permission prompt', () => {
    expect(nativeEn.ios.NSCalendarsUsageDescription).toBe(
      'ServiceLink adds your jobs to a calendar on this phone.',
    );
    expect(nativeEs.ios.NSCalendarsUsageDescription).toBe(
      'ServiceLink agrega tus trabajos a un calendario en este teléfono.',
    );
    expect(nativeEs.ios.NSCalendarsFullAccessUsageDescription).toBe(
      nativeEs.ios.NSCalendarsUsageDescription,
    );
    expect(nativeEs.ios.NSCalendarsWriteOnlyAccessUsageDescription).toBe(
      nativeEs.ios.NSCalendarsUsageDescription,
    );
  });

  it('keeps store listing files in sync', () => {
    expect(collectKeys(storeEs).sort()).toEqual(collectKeys(storeEn).sort());
  });

  it('translates Live Activity chrome', async () => {
    expect(i18n.t('home.onTheJob')).toBe('On the job');
    expect(i18n.t('common.customer')).toBe('Customer');
    expect(i18n.t('common.service')).toBe('Service');

    await i18n.changeLanguage(APP_LANGUAGE_ES);
    expect(i18n.t('home.onTheJob')).toBe('En el trabajo');
    expect(i18n.t('common.customer')).toBe('Cliente');
    expect(i18n.t('common.service')).toBe('Servicio');
  });

  it('maps the app language to a Stripe Terminal locale', () => {
    expect(stripeTerminalLocale(APP_LANGUAGE_EN)).toBe('en-US');
    expect(stripeTerminalLocale(APP_LANGUAGE_ES)).toBe('es-419');
    expect(stripeTerminalLocale(null)).toBe('en-US');
  });

  it('keeps ServiceLink as the store name in both languages', () => {
    expect(storeEn.ios.name).toBe('ServiceLink');
    expect(storeEs.ios.name).toBe('ServiceLink');
    expect(storeEn.android.title).toBe('ServiceLink');
    expect(storeEs.android.title).toBe('ServiceLink');
    expect(nativeEn.ios.CFBundleDisplayName).toBe('ServiceLink');
    expect(nativeEs.ios.CFBundleDisplayName).toBe('ServiceLink');
  });

  it('keeps App Store keywords within Apple’s 100-character limit', () => {
    expect(storeEn.ios.keywords.length).toBeLessThanOrEqual(100);
    expect(storeEs.ios.keywords.length).toBeLessThanOrEqual(100);
  });
});
