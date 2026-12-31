import { i18n } from '../../../i18n';

export function getGoogleConnectCopy() {
  return {
    title: i18n.t('reviews.showGoogleReviews'),
    lead: i18n.t('reviews.connectGoogleLead'),
    cta: i18n.t('reviews.connectToGoogle'),
    connectedTitle: i18n.t('reviews.googleConnected'),
    connectedLead: i18n.t('reviews.googleConnectedLead'),
    connectedLabel: i18n.t('reviews.connected'),
    connectingLabel: i18n.t('reviews.connecting'),
    returnError: i18n.t('reviews.connectError'),
  };
}

export const GOOGLE_CONNECT_TITLE = i18n.t('reviews.showGoogleReviews');
export const GOOGLE_CONNECT_LEAD = i18n.t('reviews.connectGoogleLead');
export const GOOGLE_CONNECT_CTA = i18n.t('reviews.connectToGoogle');
export const GOOGLE_CONNECT_CONNECTED_TITLE = i18n.t('reviews.googleConnected');
export const GOOGLE_CONNECT_CONNECTED_LEAD = i18n.t('reviews.googleConnectedLead');
export const GOOGLE_CONNECT_CONNECTED_LABEL = i18n.t('reviews.connected');
export const GOOGLE_CONNECT_CONNECTING_LABEL = i18n.t('reviews.connecting');
export const GOOGLE_CONNECT_RETURN_ERROR = i18n.t('reviews.connectError');
