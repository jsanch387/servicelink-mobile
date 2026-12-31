import { i18n } from '../../../i18n';

/** Live copy — call at read time so language changes apply. */
export function getSubscriptionsNonProCopy() {
  return {
    title: i18n.t('subscriptions.offerMemberships'),
    subtitle: i18n.t('subscriptions.offerSubtitle'),
    cta: i18n.t('subscriptions.subscribe'),
    sectionLabel: i18n.t('subscriptions.whatYouGet'),
    benefits: [
      {
        lead: i18n.t('subscriptions.recurring'),
        rest: i18n.t('subscriptions.recurringRest'),
      },
      {
        lead: i18n.t('subscriptions.shareALink'),
        rest: i18n.t('subscriptions.shareALinkRest'),
      },
      {
        lead: i18n.t('subscriptions.trackMembers'),
        rest: i18n.t('subscriptions.trackMembersRest'),
      },
    ],
  };
}

export function getSubscriptionsPaymentsOffCopy() {
  return {
    title: i18n.t('subscriptions.turnOnPaymentsTitle'),
    body: i18n.t('subscriptions.turnOnPaymentsBody'),
    cta: i18n.t('subscriptions.turnOnPayments'),
    connected: i18n.t('subscriptions.youAreConnected'),
  };
}

export function getSubscriptionsCreateFirstCopy() {
  return {
    title: i18n.t('subscriptions.createASubscription'),
    body: i18n.t('subscriptions.createFirstBody'),
    cta: i18n.t('subscriptions.createASubscription'),
    howLabel: i18n.t('common.howItWorks'),
    points: [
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
        body: i18n.t('subscriptions.sharePointBody'),
      },
      {
        key: 'manage',
        icon: 'people-outline',
        title: i18n.t('subscriptions.manageMembers'),
        body: i18n.t('subscriptions.managePointBody'),
      },
    ],
  };
}

export function getSubscriptionsMembersEmptyAfterSetup() {
  return {
    title: i18n.t('subscriptions.noSubscribersYet'),
    body: i18n.t('subscriptions.noSubscribersBody'),
  };
}

export const SUBSCRIPTIONS_NON_PRO_TITLE = i18n.t('subscriptions.offerMemberships');
export const SUBSCRIPTIONS_NON_PRO_SUBTITLE = i18n.t('subscriptions.offerSubtitle');
export const SUBSCRIPTIONS_NON_PRO_CTA = i18n.t('subscriptions.subscribe');
export const SUBSCRIPTIONS_NON_PRO_SECTION_LABEL = i18n.t('subscriptions.whatYouGet');
export const SUBSCRIPTIONS_NON_PRO_BENEFITS = getSubscriptionsNonProCopy().benefits;

export const SUBSCRIPTIONS_PAYMENTS_OFF_TITLE = i18n.t('subscriptions.turnOnPaymentsTitle');
export const SUBSCRIPTIONS_PAYMENTS_OFF_BODY = i18n.t('subscriptions.turnOnPaymentsBody');
export const SUBSCRIPTIONS_PAYMENTS_OFF_CTA = i18n.t('subscriptions.turnOnPayments');
export const SUBSCRIPTIONS_PAYMENTS_OFF_CONNECTED = i18n.t('subscriptions.youAreConnected');

export const SUBSCRIPTIONS_CREATE_FIRST_TITLE = i18n.t('subscriptions.createASubscription');
export const SUBSCRIPTIONS_CREATE_FIRST_BODY = i18n.t('subscriptions.createFirstBody');
export const SUBSCRIPTIONS_CREATE_FIRST_CTA = i18n.t('subscriptions.createASubscription');
export const SUBSCRIPTIONS_CREATE_FIRST_HOW_LABEL = i18n.t('common.howItWorks');
export const SUBSCRIPTIONS_CREATE_FIRST_POINTS = getSubscriptionsCreateFirstCopy().points;

export const SUBSCRIPTIONS_MEMBERS_EMPTY_AFTER_SETUP = getSubscriptionsMembersEmptyAfterSetup();
