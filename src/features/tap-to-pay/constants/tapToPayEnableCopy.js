import { i18n } from '../../../i18n';

export function getTapToPayEnableCopy() {
  return {
    ctaLabel: i18n.t('tapToPay.enable'),
    hint: i18n.t('tapToPay.enableHint'),
    enabledLabel: i18n.t('tapToPay.enabled'),
    promptTitle: i18n.t('tapToPay.enablePromptTitle'),
    promptBody: i18n.t('tapToPay.enablePromptBody'),
    promptCta: i18n.t('tapToPay.enable'),
    promptDismiss: i18n.t('common.notNow'),
    enableFailed: i18n.t('tapToPay.enableFailed'),
  };
}

/** Payments card — primary CTA before Apple link on this device. */
export const TAP_TO_PAY_ENABLE_CTA_LABEL = i18n.t('tapToPay.enable');

/** Payments card — short hint before enable. */
export const TAP_TO_PAY_ENABLE_HINT = i18n.t('tapToPay.enableHint');

/** Payments card — compact status after enable. */
export const TAP_TO_PAY_ENABLED_LABEL = i18n.t('tapToPay.enabled');

/** Post–Stripe Connect prompt. */
export const TAP_TO_PAY_ENABLE_PROMPT_TITLE = i18n.t('tapToPay.enablePromptTitle');

export const TAP_TO_PAY_ENABLE_PROMPT_BODY = i18n.t('tapToPay.enablePromptBody');

export const TAP_TO_PAY_ENABLE_PROMPT_CTA = i18n.t('tapToPay.enable');

export const TAP_TO_PAY_ENABLE_PROMPT_DISMISS = i18n.t('common.notNow');

/** Generic enable failure. */
export const TAP_TO_PAY_ENABLE_FAILED = i18n.t('tapToPay.enableFailed');
