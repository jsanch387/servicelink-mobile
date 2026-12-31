import { i18n } from '../../../i18n';

/** @typedef {'24h' | '7d' | '30d'} LinkViewsPeriod */

/** @type {readonly LinkViewsPeriod[]} */
export const LINK_VIEWS_PERIODS = ['24h', '7d', '30d'];

/** @returns {Record<LinkViewsPeriod, string>} */
export function getLinkViewsPeriodLabels() {
  return {
    '24h': i18n.t('home.period24h'),
    '7d': i18n.t('home.period7d'),
    '30d': i18n.t('home.period30d'),
  };
}

/** Compact label on the period dropdown trigger (top right of card). */
export function getLinkViewsPeriodDropdownLabels() {
  return {
    '24h': i18n.t('home.period24hShort'),
    '7d': i18n.t('home.period7dShort'),
    '30d': i18n.t('home.period30dShort'),
  };
}

/** @type {LinkViewsPeriod} */
export const LINK_VIEWS_DEFAULT_PERIOD = '24h';
