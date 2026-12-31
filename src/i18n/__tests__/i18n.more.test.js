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

describe('rest of More catalog', () => {
  afterEach(async () => {
    await i18n.changeLanguage(APP_LANGUAGE_EN);
  });

  it('keeps English and Spanish keys in sync', () => {
    expect(collectKeys(es).sort()).toEqual(collectKeys(en).sort());
  });

  it('translates services, availability, booking page, marketing, team, reviews, assistant, and help', async () => {
    expect(i18n.t('services.howAddonsWork')).toBe('How add-ons work');
    expect(i18n.t('availability.leadTime')).toBe('Lead time');
    expect(i18n.t('bookingLink.requestQuote')).toBe('Request Quote');
    expect(i18n.t('marketing.howPromoCodesWork')).toBe('How promo codes work');
    expect(i18n.t('team.teamMembers')).toBe('Team members');
    expect(i18n.t('reviews.connectToGoogle')).toBe('Connect to Google');
    expect(i18n.t('assistant.askAnything')).toBe('Ask anything');
    expect(i18n.t('help.empty')).toBe('More guides coming soon.');
    expect(i18n.t('legal.privacyPolicy')).toBe('Privacy policy');
    expect(i18n.t('common.gotIt')).toBe('Got it');

    await i18n.changeLanguage(APP_LANGUAGE_ES);
    expect(i18n.t('services.howAddonsWork')).toBe('Cómo funcionan los extras');
    expect(i18n.t('availability.leadTime')).toBe('Antelación');
    expect(i18n.t('bookingLink.requestQuote')).toBe('Pedir cotización');
    expect(i18n.t('marketing.howPromoCodesWork')).toBe('Cómo funcionan los códigos');
    expect(i18n.t('team.teamMembers')).toBe('Miembros del equipo');
    expect(i18n.t('reviews.connectToGoogle')).toBe('Conectar con Google');
    expect(i18n.t('assistant.askAnything')).toBe('Pregunta lo que sea');
    expect(i18n.t('help.empty')).toBe('Pronto habrá más guías.');
    expect(i18n.t('legal.privacyPolicy')).toBe('Política de privacidad');
    expect(i18n.t('common.gotIt')).toBe('Entendido');
  });
});
