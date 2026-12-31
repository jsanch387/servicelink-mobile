import { i18n } from '../../../i18n';

export function getSubscriptionsHowItWorksCopy() {
  return {
    title: i18n.t('subscriptions.howSubscriptionsWork'),
    linkLabel: i18n.t('common.howItWorks'),
    nextLabel: i18n.t('common.next'),
    doneLabel: i18n.t('common.gotIt'),
    emptyTitle: i18n.t('subscriptions.noSubscriptions'),
    steps: [
      {
        key: 'create',
        icon: 'pricetag-outline',
        title: i18n.t('subscriptions.createASubscription'),
        body: i18n.t('subscriptions.createPointBody'),
      },
      {
        key: 'share',
        icon: 'link-outline',
        title: i18n.t('subscriptions.shareYourLink'),
        body: i18n.t('subscriptions.sharePlanBody'),
      },
      {
        key: 'manage',
        icon: 'people-outline',
        title: i18n.t('subscriptions.manageMembers'),
        body: i18n.t('subscriptions.manageDueBody'),
      },
    ],
  };
}

export const SUBSCRIPTIONS_HOW_IT_WORKS_TITLE = i18n.t('subscriptions.howSubscriptionsWork');
export const SUBSCRIPTIONS_HOW_IT_WORKS_LINK_LABEL = i18n.t('common.howItWorks');
export const SUBSCRIPTIONS_HOW_IT_WORKS_NEXT_LABEL = i18n.t('common.next');
export const SUBSCRIPTIONS_HOW_IT_WORKS_DONE_LABEL = i18n.t('common.gotIt');
export const SUBSCRIPTIONS_EMPTY_TITLE = i18n.t('subscriptions.noSubscriptions');
export const SUBSCRIPTIONS_HOW_IT_WORKS_STEPS = getSubscriptionsHowItWorksCopy().steps;
