import { i18n } from '../../../i18n';

/** Top-level Payments screen tabs. */
export const PAYMENTS_SCREEN_TAB = Object.freeze({
  REVENUE: 'revenue',
  TRANSACTIONS: 'transactions',
  SETTINGS: 'settings',
});

/** Revenue first; settings last. */
export function getPaymentsScreenTabOptions() {
  return [
    { id: PAYMENTS_SCREEN_TAB.REVENUE, label: i18n.t('payments.tabRevenue') },
    { id: PAYMENTS_SCREEN_TAB.TRANSACTIONS, label: i18n.t('payments.tabTransactions') },
    { id: PAYMENTS_SCREEN_TAB.SETTINGS, label: i18n.t('payments.tabSettings') },
  ];
}

export const PAYMENTS_SCREEN_TAB_OPTIONS = getPaymentsScreenTabOptions();
