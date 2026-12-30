import { appMonthShort } from '../../i18n';

/**
 * Axis tick — always the short month.
 *
 * @param {number} monthIndex
 */
export function chartMonthTick(monthIndex) {
  if (!Number.isInteger(monthIndex) || monthIndex < 0 || monthIndex > 11) return '';
  return appMonthShort(monthIndex);
}

/**
 * Tooltip copy — short month plus year when the user scrubs a point.
 *
 * @param {number} monthIndex
 * @param {number} [year]
 */
export function chartMonthTooltip(monthIndex, year) {
  const month = chartMonthTick(monthIndex);
  if (year == null || !Number.isFinite(year)) return month;
  return `${month} ${year}`;
}
