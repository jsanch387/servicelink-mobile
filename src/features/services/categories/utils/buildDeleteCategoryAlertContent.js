import { i18n } from '../../../../i18n';
import { getUncategorizedTabLabel } from '../constants/categoryCatalogUi';

/**
 * Copy for the destructive category delete confirmation.
 *
 * @param {{ categoryName?: string; assignedServiceCount?: number }} params
 * @returns {{ title: string; message: string; confirmText: string }}
 */
export function buildDeleteCategoryAlertContent({ categoryName, assignedServiceCount = 0 }) {
  const trimmedName = String(categoryName ?? '').trim();
  const title = trimmedName
    ? i18n.t('services.deleteNamedCategory', { name: trimmedName })
    : i18n.t('services.deleteCategory');
  const count = Math.max(0, Number(assignedServiceCount) || 0);

  if (count === 0) {
    return {
      title,
      message: i18n.t('services.categoryRemoved'),
      confirmText: i18n.t('services.deleteCategoryConfirm'),
    };
  }

  const assignmentLine =
    count === 1
      ? i18n.t('services.servicesInCategory_one', {
          count,
          defaultValue: '{{count}} service is in this category.',
        })
      : i18n.t('services.servicesInCategory_other', {
          count,
          defaultValue: '{{count}} services are in this category.',
        });

  return {
    title,
    message: `${assignmentLine} ${i18n.t('services.stayOnList', {
      label: getUncategorizedTabLabel(),
      defaultValue: "They'll stay on your list and appear under {{label}}.",
    })}`,
    confirmText: i18n.t('services.deleteCategoryConfirm'),
  };
}
