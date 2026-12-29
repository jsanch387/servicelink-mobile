import { i18n } from '../../../../i18n';

export function getServiceCategoriesHowItWorksCopy() {
  return {
    title: i18n.t('services.howCategoriesWork'),
    intro: i18n.t('services.categoriesIntro'),
    items: [
      {
        icon: 'albums-outline',
        title: i18n.t('services.createGroups'),
        body: i18n.t('services.createGroupsBody'),
      },
      {
        icon: 'pricetag-outline',
        title: i18n.t('services.pickOnePerService'),
        body: i18n.t('services.pickOnePerServiceBody'),
      },
      {
        icon: 'phone-portrait-outline',
        title: i18n.t('services.customersSeeTabs'),
        body: i18n.t('services.customersSeeTabsBody'),
      },
    ],
    optionalNote: i18n.t('services.categoriesOptionalNote'),
    linkLabel: i18n.t('services.howCategoriesWorkQ'),
    dismissLabel: i18n.t('common.gotIt'),
  };
}

export const SERVICE_CATEGORIES_HOW_IT_WORKS_TITLE = i18n.t('services.howCategoriesWork');
export const SERVICE_CATEGORIES_HOW_IT_WORKS_INTRO = i18n.t('services.categoriesIntro');
export const SERVICE_CATEGORIES_HOW_IT_WORKS_ITEMS = getServiceCategoriesHowItWorksCopy().items;
export const SERVICE_CATEGORIES_HOW_IT_WORKS_OPTIONAL_NOTE = i18n.t(
  'services.categoriesOptionalNote',
);
export const SERVICE_CATEGORIES_HOW_IT_WORKS_LINK_LABEL = i18n.t('services.howCategoriesWorkQ');
export const SERVICE_CATEGORIES_HOW_IT_WORKS_TAB_LINK_LABEL = i18n.t('common.howItWorks');
export const SERVICE_CATEGORIES_HOW_IT_WORKS_DISMISS_LABEL = i18n.t('common.gotIt');
