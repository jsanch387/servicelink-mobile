import { i18n } from '../../i18n';

/** @typedef {'promo_code' | 'sale'} MarketingCampaignKind */
/** @typedef {'active' | 'scheduled' | 'ended' | 'disabled'} MarketingCampaignStatus */

export const MARKETING_CAMPAIGN_KIND = {
  PROMO_CODE: 'promo_code',
  SALE: 'sale',
};

export const MARKETING_TAB_PROMOS = 'promos';
export const MARKETING_TAB_SALES = 'sales';

export function getPromoCodesEmpty() {
  return {
    title: i18n.t('marketing.noPromoCodes'),
    body: i18n.t('marketing.noPromoCodesBody'),
  };
}

export function getSalesEmpty() {
  return {
    title: i18n.t('marketing.noSales'),
    body: i18n.t('marketing.noSalesBody'),
  };
}

export const PROMO_CODES_EMPTY = getPromoCodesEmpty();
export const SALES_EMPTY = getSalesEmpty();
