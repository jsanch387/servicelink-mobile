import { APP_LANGUAGE_EN, APP_LANGUAGE_ES } from '../constants';
import { i18n } from '../i18n';
import en from '../locales/en.json';
import es from '../locales/es.json';

function collectKeys(value, prefix = '') {
  if (value == null || typeof value !== 'object' || Array.isArray(value)) {
    return prefix ? [prefix] : [];
  }
  return Object.keys(value).flatMap((key) =>
    collectKeys(value[key], prefix ? `${prefix}.${key}` : key),
  );
}

describe('daily-driver catalog', () => {
  afterEach(async () => {
    await i18n.changeLanguage(APP_LANGUAGE_EN);
  });

  it('keeps English and Spanish keys in sync', () => {
    expect(collectKeys(es).sort()).toEqual(collectKeys(en).sort());
  });

  it('translates auth, home, bookings, customers, and language picker', async () => {
    expect(i18n.t('auth.signIn')).toBe('Sign in');
    expect(i18n.t('home.nextUp')).toBe('Next Up');
    expect(i18n.t('bookings.filterUpcoming')).toBe('Upcoming');
    expect(i18n.t('customers.addCustomer')).toBe('Add customer');
    expect(i18n.t('account.language')).toBe('Language');
    expect(i18n.t('common.tryAgain')).toBe('Try again');

    await i18n.changeLanguage(APP_LANGUAGE_ES);
    expect(i18n.t('auth.signIn')).toBe('Iniciar sesión');
    expect(i18n.t('home.nextUp')).toBe('Siguiente');
    expect(i18n.t('bookings.filterUpcoming')).toBe('Próximas');
    expect(i18n.t('customers.addCustomer')).toBe('Agregar cliente');
    expect(i18n.t('account.language')).toBe('Idioma');
    expect(i18n.t('common.tryAgain')).toBe('Intentar de nuevo');
  });
});
