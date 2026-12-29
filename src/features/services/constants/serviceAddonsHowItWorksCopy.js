import { i18n } from '../../../i18n';

export function getServiceAddonsHowItWorksCopy() {
  return {
    title: i18n.t('services.howAddonsWork'),
    intro: i18n.t('services.addonsIntro'),
    items: [
      {
        icon: 'add-circle-outline',
        title: i18n.t('services.createAddonsHere'),
        body: i18n.t('services.createAddonsHereBody'),
      },
      {
        icon: 'construct-outline',
        title: i18n.t('services.turnOnPerService'),
        body: i18n.t('services.turnOnPerServiceBody'),
      },
      {
        icon: 'cart-outline',
        title: i18n.t('services.customersPickAtCheckout'),
        body: i18n.t('services.customersPickAtCheckoutBody'),
      },
    ],
    optionalNote: i18n.t('services.addonsOptionalNote'),
    linkLabel: i18n.t('common.howItWorks'),
    dismissLabel: i18n.t('common.gotIt'),
  };
}

export const SERVICE_ADDONS_HOW_IT_WORKS_TITLE = i18n.t('services.howAddonsWork');
export const SERVICE_ADDONS_HOW_IT_WORKS_INTRO = i18n.t('services.addonsIntro');
export const SERVICE_ADDONS_HOW_IT_WORKS_ITEMS = getServiceAddonsHowItWorksCopy().items;
export const SERVICE_ADDONS_HOW_IT_WORKS_OPTIONAL_NOTE = i18n.t('services.addonsOptionalNote');
export const SERVICE_ADDONS_HOW_IT_WORKS_LINK_LABEL = i18n.t('common.howItWorks');
export const SERVICE_ADDONS_HOW_IT_WORKS_DISMISS_LABEL = i18n.t('common.gotIt');
