import { i18n } from '../../../i18n';

export function getTapToPayConnectCopy() {
  return {
    notSetUpTitle: i18n.t('tapToPay.notSetUp'),
    notSetUpHint: i18n.t('tapToPay.notSetUpHint'),
    setupPaymentsCta: i18n.t('tapToPay.setUpPayments'),
    dismissLabel: i18n.t('common.notNow'),
    memberNotReadyTitle: i18n.t('tapToPay.notSetUp'),
    memberNotReadyHint: i18n.t('tapToPay.memberNotReadyHint'),
    memberNotReadyCta: i18n.t('common.gotIt'),
    setupA11y: i18n.t('tapToPay.setupA11y'),
    memberNotReadyA11y: i18n.t('tapToPay.memberNotReadyA11y'),
    collectA11y: i18n.t('tapToPay.collectA11y'),
    checkoutButton: i18n.t('tapToPay.checkoutButton'),
  };
}

/** Title when Tap to Pay is tapped but payments are not configured. */
export const TAP_TO_PAY_NOT_SET_UP_TITLE = i18n.t('tapToPay.notSetUp');

/** Short explanation under the title. */
export const TAP_TO_PAY_NOT_SET_UP_HINT = i18n.t('tapToPay.notSetUpHint');

/** CTA that opens More → Payments to begin Stripe onboarding. */
export const TAP_TO_PAY_SETUP_PAYMENTS_CTA_LABEL = i18n.t('tapToPay.setUpPayments');

/** @deprecated Use TAP_TO_PAY_SETUP_PAYMENTS_CTA_LABEL */
export const TAP_TO_PAY_GET_STARTED_LABEL = TAP_TO_PAY_SETUP_PAYMENTS_CTA_LABEL;

export const TAP_TO_PAY_SETUP_DISMISS_LABEL = i18n.t('common.notNow');

/**
 * Team member when the shop cannot take Tap to Pay yet.
 * They collect on the shop account once it is ready, and never open payment setup.
 */
export const TAP_TO_PAY_MEMBER_NOT_READY_TITLE = i18n.t('tapToPay.notSetUp');

export const TAP_TO_PAY_MEMBER_NOT_READY_HINT = i18n.t('tapToPay.memberNotReadyHint');

export const TAP_TO_PAY_MEMBER_NOT_READY_CTA = i18n.t('common.gotIt');

/** Accessibility hint when Connect is not ready. */
export const TAP_TO_PAY_SETUP_ACCESSIBILITY_HINT = i18n.t('tapToPay.setupA11y');

/** Accessibility hint for a teammate when the shop cannot take Tap to Pay yet. */
export const TAP_TO_PAY_MEMBER_NOT_READY_ACCESSIBILITY_HINT = i18n.t('tapToPay.memberNotReadyA11y');

/** Accessibility hint when Connect is ready. */
export const TAP_TO_PAY_COLLECT_ACCESSIBILITY_HINT = i18n.t('tapToPay.collectA11y');

/**
 * Complete-visit checkout CTA when Mark as paid is also shown (Apple 5.4, US Appendix C short form).
 * Long form for US is “Tap to Pay on iPhone”; short form is approved for multi-option checkout.
 */
export const TAP_TO_PAY_CHECKOUT_BUTTON_LABEL = i18n.t('tapToPay.checkoutButton');
