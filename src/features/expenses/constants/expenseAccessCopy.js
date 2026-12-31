import { i18n } from '../../../i18n';

/** App Store–safe copy when expenses require Pro. Subscribe continues on the web. */
export function getExpensesWebAccessCopy() {
  return {
    title: i18n.t('expenses.trackExpenses'),
    subtitle: i18n.t('expenses.webAccessSubtitle'),
    cta: i18n.t('common.subscribeOnWeb'),
    sectionLabel: i18n.t('expenses.whatYouGet'),
    benefits: [
      { lead: i18n.t('expenses.recordCosts'), rest: i18n.t('expenses.recordCostsRest') },
      { lead: i18n.t('expenses.seeTheMonth'), rest: i18n.t('expenses.seeTheMonthRest') },
      { lead: i18n.t('expenses.keepARecord'), rest: i18n.t('expenses.keepARecordRest') },
    ],
  };
}

export const EXPENSES_WEB_ACCESS_TITLE = i18n.t('expenses.trackExpenses');
export const EXPENSES_WEB_ACCESS_SUBTITLE = i18n.t('expenses.webAccessSubtitle');
export const EXPENSES_WEB_ACCESS_CTA = i18n.t('common.subscribeOnWeb');
export const EXPENSES_WEB_ACCESS_SECTION_LABEL = i18n.t('expenses.whatYouGet');
export const EXPENSES_WEB_ACCESS_BENEFITS = getExpensesWebAccessCopy().benefits;
