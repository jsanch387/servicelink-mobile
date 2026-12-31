import { i18n } from '../../../i18n';

/** Revenue time ranges for Payments → Revenue. */
export const REVENUE_RANGE = Object.freeze({
  WEEK: 'week',
  MONTH: 'month',
  YEAR: 'year',
  ALL: 'all',
  CUSTOM: 'custom',
});

export function getRevenueRangeOptions() {
  return [
    { id: REVENUE_RANGE.WEEK, label: i18n.t('common.rangeWeek') },
    { id: REVENUE_RANGE.MONTH, label: i18n.t('common.rangeMonth') },
    { id: REVENUE_RANGE.YEAR, label: i18n.t('common.rangeYear') },
    { id: REVENUE_RANGE.ALL, label: i18n.t('common.rangeAllTime') },
    { id: REVENUE_RANGE.CUSTOM, label: i18n.t('common.rangeCustom') },
  ];
}

export const REVENUE_RANGE_OPTIONS = getRevenueRangeOptions();

/** Daily chart bars for custom windows up to this many inclusive days. */
export const REVENUE_CUSTOM_DAILY_MAX_DAYS = 31;
/** Weekly chart bars for custom windows up to this many inclusive days. */
export const REVENUE_CUSTOM_WEEKLY_MAX_DAYS = 180;

/**
 * Quiet caption under the amount when the selected range has $0.
 * Prefer letting zeros + chart tell the story — avoid “no jobs this month” banners.
 */
export const REVENUE_EMPTY_CAPTION = i18n.t('payments.finishAJob');
