import { i18n } from '../../../i18n';

/** Max services a free-plan business can have in the catalog (expanded access: no app-side cap). */
export const FREE_TIER_MAX_SERVICES = 5;

/**
 * App Store–safe copy for the free-tier services cap (no "Upgrade" / pricing language).
 *
 * @param {number} [limit]
 */
export function freeTierServicesLimitCopy(limit = FREE_TIER_MAX_SERVICES) {
  return {
    alertTitle: i18n.t('services.limitReached'),
    alertMessage: i18n.t('services.limitMessage', { limit }),
    inlineHint: i18n.t('services.usedAll', { limit }),
    inlineHintAction: i18n.t('home.signInOnTheWeb'),
    sheetError: i18n.t('services.limitSheetError', { limit }),
  };
}
