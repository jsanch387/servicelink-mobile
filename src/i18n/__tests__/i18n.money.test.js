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

describe('money catalog', () => {
  afterEach(async () => {
    await i18n.changeLanguage(APP_LANGUAGE_EN);
  });

  it('keeps English and Spanish keys in sync', () => {
    expect(collectKeys(es).sort()).toEqual(collectKeys(en).sort());
  });

  it('translates payments, quotes, invoices, Tap to Pay, expenses, and subscriptions', async () => {
    expect(i18n.t('payments.connectWithStripe')).toBe('Connect with Stripe');
    expect(i18n.t('quotes.filterRequested')).toBe('Requested');
    expect(i18n.t('invoices.sendInvoices')).toBe('Send invoices');
    expect(i18n.t('tapToPay.enable')).toBe('Enable Tap to Pay');
    expect(i18n.t('expenses.addExpense')).toBe('Add expense');
    expect(i18n.t('subscriptions.hubSubscriptions')).toBe('Subscriptions');
    expect(i18n.t('common.tryAgain')).toBe('Try again');

    await i18n.changeLanguage(APP_LANGUAGE_ES);
    expect(i18n.t('payments.connectWithStripe')).toBe('Conectar con Stripe');
    expect(i18n.t('quotes.filterRequested')).toBe('Solicitadas');
    expect(i18n.t('invoices.sendInvoices')).toBe('Enviar facturas');
    expect(i18n.t('tapToPay.enable')).toBe('Activar Tap to Pay');
    expect(i18n.t('expenses.addExpense')).toBe('Agregar gasto');
    expect(i18n.t('subscriptions.hubSubscriptions')).toBe('Suscripciones');
    expect(i18n.t('common.tryAgain')).toBe('Intentar de nuevo');
  });
});
