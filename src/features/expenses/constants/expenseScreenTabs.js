import { i18n } from '../../../i18n';

export const EXPENSE_SCREEN_TAB = {
  OVERVIEW: 'overview',
  LIST: 'list',
};

export function getExpenseScreenTabOptions() {
  return [
    { key: EXPENSE_SCREEN_TAB.OVERVIEW, label: i18n.t('expenses.overview') },
    { key: EXPENSE_SCREEN_TAB.LIST, label: i18n.t('expenses.list') },
  ];
}

export const EXPENSE_SCREEN_TAB_OPTIONS = getExpenseScreenTabOptions();
