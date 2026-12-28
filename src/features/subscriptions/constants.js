import { i18n } from '../../i18n';

export const SUBSCRIPTIONS_TAB_ACTIVE = 'active';
export const SUBSCRIPTIONS_TAB_CANCELED = 'canceled';

export function getSubscriptionsTabOptions() {
  return [
    { key: SUBSCRIPTIONS_TAB_ACTIVE, label: i18n.t('subscriptions.tabActive') },
    { key: SUBSCRIPTIONS_TAB_CANCELED, label: i18n.t('subscriptions.tabCanceled') },
  ];
}

export const SUBSCRIPTIONS_TAB_OPTIONS = getSubscriptionsTabOptions();

/** Top-level hub on the live Subscriptions screen. */
export const SUBSCRIPTIONS_HUB_PLANS = 'plans';
export const SUBSCRIPTIONS_HUB_SUBSCRIBERS = 'subscribers';

export function getSubscriptionsHubOptions() {
  return [
    { key: SUBSCRIPTIONS_HUB_PLANS, label: i18n.t('subscriptions.hubSubscriptions') },
    { key: SUBSCRIPTIONS_HUB_SUBSCRIBERS, label: i18n.t('subscriptions.hubSubscribers') },
  ];
}

export const SUBSCRIPTIONS_HUB_OPTIONS = getSubscriptionsHubOptions();

export function getSubscriptionsPlansEmpty() {
  return {
    title: i18n.t('subscriptions.noSubscriptionsYet'),
    body: i18n.t('subscriptions.noSubscriptionsBody'),
  };
}

export const SUBSCRIPTIONS_PLANS_EMPTY = getSubscriptionsPlansEmpty();

export function getSubscriptionsListEmpty() {
  return {
    [SUBSCRIPTIONS_TAB_ACTIVE]: {
      title: i18n.t('subscriptions.noActive'),
      body: i18n.t('subscriptions.noActiveBody'),
    },
    [SUBSCRIPTIONS_TAB_CANCELED]: {
      title: i18n.t('subscriptions.noCanceled'),
      body: i18n.t('subscriptions.noCanceledBody'),
    },
  };
}

export const SUBSCRIPTIONS_LIST_EMPTY = getSubscriptionsListEmpty();

export const SUBSCRIPTION_CANCEL_ALERT_TITLE = i18n.t('subscriptions.cancelTitle');
export const SUBSCRIPTION_CANCEL_ALERT_MESSAGE = i18n.t('subscriptions.cancelMessage');
export const SUBSCRIPTION_CANCEL_BUTTON = i18n.t('subscriptions.cancelSubscription');
export const SUBSCRIPTION_CANCEL_KEEP = i18n.t('subscriptions.keepSubscription');
export const SUBSCRIPTION_CANCEL_PERIOD_END = i18n.t('subscriptions.cancelPeriodEnd');
export const SUBSCRIPTION_CANCEL_NOW = i18n.t('subscriptions.cancelNow');

export const SUBSCRIPTION_REBOOK_BUTTON = i18n.t('subscriptions.sendScheduleLink');
export const SUBSCRIPTION_REBOOK_NO_CONTACT = i18n.t('subscriptions.noContact');

export const SUBSCRIPTION_DETAIL_NOT_FOUND = i18n.t('subscriptions.notFound');

export const SUBSCRIPTION_CREATE_SUCCESS = i18n.t('subscriptions.created');
export const SUBSCRIPTION_SAVE_SUCCESS = i18n.t('subscriptions.saved');
export const SUBSCRIPTION_DELETE_SUCCESS = i18n.t('subscriptions.deleted');

export const SUBSCRIPTION_DELETE_ALERT_TITLE = i18n.t('subscriptions.deleteTitle');
export const SUBSCRIPTION_DELETE_ALERT_MESSAGE = i18n.t('subscriptions.deleteMessage');
export const SUBSCRIPTION_DELETE_CONFIRM = i18n.t('common.delete');
export const SUBSCRIPTION_DELETE_BLOCKED_TITLE = i18n.t('subscriptions.cantDeleteYet');
export const SUBSCRIPTION_DELETE_BLOCKED_MESSAGE = i18n.t('subscriptions.cantDeleteMessage');
