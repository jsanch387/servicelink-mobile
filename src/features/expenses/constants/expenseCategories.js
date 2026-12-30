import { i18n } from '../../../i18n';

export const EXPENSE_CATEGORY = {
  SUPPLIES: 'supplies',
  FUEL: 'fuel',
  INSURANCE: 'insurance',
  EQUIPMENT: 'equipment',
  OTHER: 'other',
};

export function getExpenseCategoryOptions() {
  return [
    { key: EXPENSE_CATEGORY.SUPPLIES, label: i18n.t('expenses.supplies') },
    { key: EXPENSE_CATEGORY.FUEL, label: i18n.t('expenses.fuel') },
    { key: EXPENSE_CATEGORY.INSURANCE, label: i18n.t('expenses.insurance') },
    { key: EXPENSE_CATEGORY.EQUIPMENT, label: i18n.t('expenses.equipment') },
    { key: EXPENSE_CATEGORY.OTHER, label: i18n.t('expenses.other') },
  ];
}

export const EXPENSE_CATEGORY_OPTIONS = getExpenseCategoryOptions();

export const EXPENSE_CATEGORY_DEFAULT = EXPENSE_CATEGORY.OTHER;

export function expenseCategoryLabel(key) {
  return (
    getExpenseCategoryOptions().find((option) => option.key === key)?.label ??
    i18n.t('expenses.other')
  );
}

export function normalizeExpenseCategory(key) {
  if (EXPENSE_CATEGORY_OPTIONS.some((option) => option.key === key)) return key;
  return EXPENSE_CATEGORY_DEFAULT;
}
