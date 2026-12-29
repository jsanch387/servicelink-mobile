import { i18n } from '../../../i18n';
import { MARKETING_TAB_PROMOS, MARKETING_TAB_SALES } from '../constants';

export function getPromoCodesHowItWorksCopy() {
  return {
    title: i18n.t('marketing.howPromoCodesWork'),
    intro: i18n.t('marketing.promoIntro'),
    items: [
      {
        icon: 'ticket-outline',
        title: i18n.t('marketing.createACode'),
        body: i18n.t('marketing.createACodeBody'),
      },
      {
        icon: 'share-outline',
        title: i18n.t('marketing.shareItAnywhere'),
        body: i18n.t('marketing.shareItAnywhereBody'),
      },
      {
        icon: 'keypad-outline',
        title: i18n.t('marketing.theyEnterIt'),
        body: i18n.t('marketing.theyEnterItBody'),
      },
    ],
    optionalNote: i18n.t('marketing.promoOptionalNote'),
    linkLabel: i18n.t('common.howItWorks'),
    dismissLabel: i18n.t('common.gotIt'),
  };
}

export function getSalesHowItWorksCopy() {
  return {
    title: i18n.t('marketing.howSalesWork'),
    intro: i18n.t('marketing.salesIntro'),
    items: [
      {
        icon: 'megaphone-outline',
        title: i18n.t('marketing.nameYourSale'),
        body: i18n.t('marketing.nameYourSaleBody'),
      },
      {
        icon: 'calendar-outline',
        title: i18n.t('marketing.datesOptional'),
        body: i18n.t('marketing.datesOptionalBody'),
      },
      {
        icon: 'link-outline',
        title: i18n.t('marketing.customersSeeIt'),
        body: i18n.t('marketing.customersSeeItBody'),
      },
    ],
    optionalNote: i18n.t('marketing.salesOptionalNote'),
    linkLabel: i18n.t('common.howItWorks'),
    dismissLabel: i18n.t('common.gotIt'),
  };
}

export function getMarketingHowItWorksByTab() {
  return {
    [MARKETING_TAB_PROMOS]: getPromoCodesHowItWorksCopy(),
    [MARKETING_TAB_SALES]: getSalesHowItWorksCopy(),
  };
}

export const MARKETING_HOW_IT_WORKS_LINK_LABEL = i18n.t('common.howItWorks');
export const MARKETING_HOW_IT_WORKS_DISMISS_LABEL = i18n.t('common.gotIt');
export const MARKETING_HOW_IT_WORKS_BY_TAB = getMarketingHowItWorksByTab();

export const PROMO_CODES_HOW_IT_WORKS_TITLE = i18n.t('marketing.howPromoCodesWork');
export const PROMO_CODES_HOW_IT_WORKS_INTRO = i18n.t('marketing.promoIntro');
export const PROMO_CODES_HOW_IT_WORKS_ITEMS = getPromoCodesHowItWorksCopy().items;
export const PROMO_CODES_HOW_IT_WORKS_OPTIONAL_NOTE = i18n.t('marketing.promoOptionalNote');
export const PROMO_CODES_HOW_IT_WORKS_LINK_LABEL = i18n.t('common.howItWorks');
export const PROMO_CODES_HOW_IT_WORKS_DISMISS_LABEL = i18n.t('common.gotIt');

export const SALES_HOW_IT_WORKS_TITLE = i18n.t('marketing.howSalesWork');
export const SALES_HOW_IT_WORKS_INTRO = i18n.t('marketing.salesIntro');
export const SALES_HOW_IT_WORKS_ITEMS = getSalesHowItWorksCopy().items;
export const SALES_HOW_IT_WORKS_OPTIONAL_NOTE = i18n.t('marketing.salesOptionalNote');
export const SALES_HOW_IT_WORKS_LINK_LABEL = i18n.t('common.howItWorks');
export const SALES_HOW_IT_WORKS_DISMISS_LABEL = i18n.t('common.gotIt');
