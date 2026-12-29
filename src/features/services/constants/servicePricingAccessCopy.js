import { i18n } from '../../../i18n';

/**
 * App Store–safe copy when multiple service prices need account changes on web.
 */
export function getServicePricingAccessCopy() {
  return {
    title: i18n.t('services.multiplePrices'),
    hint: i18n.t('services.multiplePricesHint'),
    alertTitle: i18n.t('services.multiplePrices'),
    alertMessage: i18n.t('services.multiplePricesAlert'),
    cta: i18n.t('home.signInOnTheWeb'),
    buttonTitle: i18n.t('home.signInOnTheWeb'),
    /** Collapsed section subtitle when user already has saved options but cannot edit in-app. */
    collapsedSubtitleWithSaved: (count) => i18n.t('services.savedManageOnWeb', { count }),
    collapsedSubtitleEmpty: i18n.t('services.multiplePrices'),
  };
}

export const getServiceMultiplePricingAccessCopy = getServicePricingAccessCopy;

export const SERVICE_PRICING_ACCESS_TITLE = i18n.t('services.multiplePrices');
export const SERVICE_PRICING_ACCESS_HINT = i18n.t('services.multiplePricesHint');
export const SERVICE_PRICING_ACCESS_ALERT_TITLE = i18n.t('services.multiplePrices');
export const SERVICE_PRICING_ACCESS_ALERT_MESSAGE = i18n.t('services.multiplePricesAlert');
export const SERVICE_PRICING_ACCESS_CTA = i18n.t('home.signInOnTheWeb');

/** Frozen English at module load — tests and any leftover named-export imports. */
export const serviceMultiplePricingAccessCopy = getServicePricingAccessCopy();
