import { i18n } from '../../../i18n';

export const EXPENSE_RANGE = {
  WEEK: 'week',
  MONTH: 'month',
  YEAR: 'year',
  ALL: 'all',
  CUSTOM: 'custom',
};

export function getExpenseRangeFilters() {
  return [
    { key: EXPENSE_RANGE.WEEK, label: i18n.t('common.rangeWeek') },
    { key: EXPENSE_RANGE.MONTH, label: i18n.t('common.rangeMonth') },
    { key: EXPENSE_RANGE.YEAR, label: i18n.t('common.rangeYear') },
    { key: EXPENSE_RANGE.ALL, label: i18n.t('common.rangeAllTime') },
    { key: EXPENSE_RANGE.CUSTOM, label: i18n.t('common.rangeCustom') },
  ];
}

export const EXPENSE_RANGE_FILTERS = getExpenseRangeFilters();

export const EXPENSE_RANGE_DEFAULT = EXPENSE_RANGE.MONTH;

export function expenseRangeCaption(range) {
  if (range === EXPENSE_RANGE.WEEK) return i18n.t('common.thisWeek');
  if (range === EXPENSE_RANGE.YEAR) return i18n.t('common.thisYear');
  if (range === EXPENSE_RANGE.ALL) return i18n.t('common.rangeAllTime');
  if (range === EXPENSE_RANGE.CUSTOM) return i18n.t('common.rangeCustom');
  return i18n.t('common.thisMonth');
}

export function expenseRangeCompareName(range) {
  if (range === EXPENSE_RANGE.WEEK) return i18n.t('expenses.lastWeek');
  if (range === EXPENSE_RANGE.YEAR) return i18n.t('expenses.lastYear');
  if (range === EXPENSE_RANGE.ALL) return '';
  if (range === EXPENSE_RANGE.CUSTOM) return i18n.t('expenses.priorPeriod');
  return i18n.t('expenses.lastMonth');
}
