import { i18n } from '../../../i18n';

export function getMarketingAccessCopy() {
  return {
    title: i18n.t('marketing.proFeatureTitle'),
    message: i18n.t('marketing.proFeatureBody'),
    cta: i18n.t('home.signInOnTheWeb'),
  };
}

export function getMarketingProAccess() {
  const copy = getMarketingAccessCopy();
  return {
    alertTitle: copy.title,
    alertMessage: copy.message,
  };
}

export const MARKETING_PRO_ACCESS = getMarketingProAccess();
export const MARKETING_ACCESS_TITLE = i18n.t('marketing.proFeatureTitle');
export const MARKETING_ACCESS_MESSAGE = i18n.t('marketing.proFeatureBody');
export const MARKETING_ACCESS_CTA = i18n.t('home.signInOnTheWeb');
