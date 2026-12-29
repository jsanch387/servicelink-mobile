import { i18n } from '../../../i18n';

function countOf(value) {
  return Math.max(0, Number(value) || 0);
}

export function formatServiceCount(count) {
  const n = countOf(count);
  return n === 1
    ? i18n.t('services.serviceCount_one', { count: n, defaultValue: '{{count}} service' })
    : i18n.t('services.serviceCount_other', { count: n, defaultValue: '{{count}} services' });
}

export function formatCategoryCount(count) {
  const n = countOf(count);
  return n === 1
    ? i18n.t('services.categoryCount_one', { count: n, defaultValue: '{{count}} category' })
    : i18n.t('services.categoryCount_other', { count: n, defaultValue: '{{count}} categories' });
}

export function formatAddonCount(count) {
  const n = countOf(count);
  return n === 1
    ? i18n.t('services.addonCount_one', { count: n, defaultValue: '{{count}} add-on' })
    : i18n.t('services.addonCount_other', { count: n, defaultValue: '{{count}} add-ons' });
}

export function formatPriceCount(count) {
  const n = countOf(count);
  if (n === 0) return i18n.t('services.none');
  return n === 1
    ? i18n.t('services.priceCount_one', { count: n, defaultValue: '{{count}} price' })
    : i18n.t('services.priceCount_other', { count: n, defaultValue: '{{count}} prices' });
}
