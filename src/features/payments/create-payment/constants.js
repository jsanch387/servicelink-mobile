import { i18n } from '../../../i18n';

/** Space under the nav header — Apple large-title breathing room. */
export const CREATE_PAYMENT_PAGE_PAD_TOP = 28;

export const CREATE_PAYMENT_STEP = {
  CHOOSE: 'choose',
  COLLECT: 'collect',
  COLLECT_PAID: 'collect_paid',
  LINK_FORM: 'link_form',
  LINK_READY: 'link_ready',
};

export const CREATE_PAYMENT_TITLE = i18n.t('payments.getPaid');

export const CREATE_PAYMENT_SUBTITLE = i18n.t('payments.takeAPayment');

export const CREATE_PAYMENT_COLLECT_TITLE = i18n.t('payments.tapToPay');

export const CREATE_PAYMENT_COLLECT_SUBTITLE = i18n.t('payments.theyTapOnYours');

export const CREATE_PAYMENT_PAID_TITLE = i18n.t('payments.yourePaid');

export const CREATE_PAYMENT_PAID_SUBTITLE = i18n.t('payments.paymentWentThrough');

export const CREATE_PAYMENT_LINK_TITLE = i18n.t('payments.paymentLink');

export const CREATE_PAYMENT_LINK_SUBTITLE = i18n.t('payments.paymentLinkSubtitle');

export const CREATE_PAYMENT_LINK_CREATE_LABEL = i18n.t('payments.createPaymentLink');

export const CREATE_PAYMENT_LINK_READY_TITLE = i18n.t('payments.paymentLinkReady');

export const CREATE_PAYMENT_LINK_READY_SUBTITLE = i18n.t('payments.shareTheyPay');

export const CREATE_PAYMENT_LINK_READY_EXPIRES = i18n.t('payments.expires24h');

export const CREATE_PAYMENT_MODE = {
  COLLECT_NOW: 'collect_now',
  SEND_LINK: 'send_link',
};

export function getCreatePaymentModeCopy() {
  return {
    [CREATE_PAYMENT_MODE.COLLECT_NOW]: {
      title: i18n.t('payments.tapToPay'),
      subtitle: i18n.t('payments.theyTapOnIphone'),
      eyebrow: i18n.t('payments.now'),
      icon: 'contactless-payment',
      iconLibrary: 'material-community',
    },
    [CREATE_PAYMENT_MODE.SEND_LINK]: {
      title: i18n.t('payments.paymentLink'),
      subtitle: i18n.t('payments.sendLinkSubtitle'),
      eyebrow: i18n.t('payments.later'),
      icon: 'link-outline',
      iconLibrary: 'ionicons',
    },
  };
}

export const CREATE_PAYMENT_MODE_COPY = getCreatePaymentModeCopy();
