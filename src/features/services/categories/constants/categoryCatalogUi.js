import { i18n } from '../../../../i18n';
import { UNCATEGORIZED_SERVICES_GROUP_ID } from './categoryIds';

export function getUncategorizedTabLabel() {
  return i18n.t('services.noCategory');
}

export function getUncategorizedCategoryOption() {
  return {
    value: '',
    label: i18n.t('services.none'),
  };
}

/** Owner-facing label for services with no category (tab pill + empty states). */
export const UNCATEGORIZED_TAB_LABEL = i18n.t('services.noCategory');

/** Prepended to category pickers so assignment stays optional. */
export const UNCATEGORIZED_CATEGORY_OPTION = {
  value: '',
  label: i18n.t('services.none'),
};

/**
 * Show horizontal category tabs only when grouping is useful:
 * - 0 categories → flat list
 * - 1 category and every service is in it → flat list (tabs would be redundant)
 * - 1 category + unassigned services → tabs (e.g. Cars | No category)
 * - 2+ categories → tabs
 */
export function shouldShowCategoryTabs({ categories, services, serviceCategoryById }) {
  const list = categories ?? [];
  if (list.length === 0) return false;
  if (list.length >= 2) return true;

  const uncategorizedCount = (services ?? []).filter(
    (service) => !serviceCategoryById?.[service.id],
  ).length;
  return uncategorizedCount > 0;
}

export function isUncategorizedTabId(tabId) {
  return tabId === UNCATEGORIZED_SERVICES_GROUP_ID;
}
