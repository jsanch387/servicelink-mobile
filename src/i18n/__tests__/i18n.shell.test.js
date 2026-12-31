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

describe('app shell catalog', () => {
  afterEach(async () => {
    await i18n.changeLanguage(APP_LANGUAGE_EN);
  });

  it('keeps English and Spanish keys in sync', () => {
    expect(collectKeys(es).sort()).toEqual(collectKeys(en).sort());
  });

  it('translates tabs and More chrome', async () => {
    expect(i18n.t('tabs.home')).toBe('Home');
    expect(i18n.t('tabs.more')).toBe('More');
    expect(i18n.t('nav.account')).toBe('Account');
    expect(i18n.t('more.logOut')).toBe('Log out');

    await i18n.changeLanguage(APP_LANGUAGE_ES);
    expect(i18n.t('tabs.home')).toBe('Inicio');
    expect(i18n.t('tabs.more')).toBe('Más');
    expect(i18n.t('nav.account')).toBe('Cuenta');
    expect(i18n.t('more.logOut')).toBe('Cerrar sesión');
  });
});
