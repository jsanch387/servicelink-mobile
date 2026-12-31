import { i18n } from '../../../i18n';

/** App Store–safe copy when payments require expanded account access on web. Live getters. */
export const paymentsAccessCopy = {
  get title() {
    return i18n.t('payments.acceptOnline');
  },
  get subtitle() {
    return i18n.t('payments.webAccessSubtitle');
  },
  get cta() {
    return i18n.t('common.subscribeOnWeb');
  },
};

export const PAYMENTS_WEB_ACCESS_TITLE = i18n.t('payments.acceptOnline');
export const PAYMENTS_WEB_ACCESS_SUBTITLE = i18n.t('payments.webAccessSubtitle');
export const PAYMENTS_WEB_ACCESS_CTA = i18n.t('common.subscribeOnWeb');
