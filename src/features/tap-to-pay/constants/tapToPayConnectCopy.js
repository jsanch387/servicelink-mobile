/** Title when Tap to Pay is tapped but payments are not configured. */
export const TAP_TO_PAY_NOT_SET_UP_TITLE = 'Payments not set up';

/** Short explanation under the title. */
export const TAP_TO_PAY_NOT_SET_UP_HINT =
  'Set up payments on ServiceLink to collect contactless payments when you complete a job. Mark as paid is always available.';

/** CTA that opens More → Payments to begin Stripe onboarding. */
export const TAP_TO_PAY_SETUP_PAYMENTS_CTA_LABEL = 'Set up payments';

/** @deprecated Use TAP_TO_PAY_SETUP_PAYMENTS_CTA_LABEL */
export const TAP_TO_PAY_GET_STARTED_LABEL = TAP_TO_PAY_SETUP_PAYMENTS_CTA_LABEL;

export const TAP_TO_PAY_SETUP_DISMISS_LABEL = 'Not now';

/**
 * Team member when the shop cannot take Tap to Pay yet.
 * They collect on the shop account once it is ready, and never open payment setup.
 */
export const TAP_TO_PAY_MEMBER_NOT_READY_TITLE = 'Payments not set up';

export const TAP_TO_PAY_MEMBER_NOT_READY_HINT =
  'The shop owner needs to finish payment setup before you can collect with Tap to Pay. Mark as paid is still available.';

export const TAP_TO_PAY_MEMBER_NOT_READY_CTA = 'Got it';

/** Accessibility hint when Connect is not ready. */
export const TAP_TO_PAY_SETUP_ACCESSIBILITY_HINT = 'Opens payments setup to enable Tap to Pay';

/** Accessibility hint for a teammate when the shop cannot take Tap to Pay yet. */
export const TAP_TO_PAY_MEMBER_NOT_READY_ACCESSIBILITY_HINT =
  'Tap to Pay is waiting on the shop owner to finish payment setup';

/** Accessibility hint when Connect is ready. */
export const TAP_TO_PAY_COLLECT_ACCESSIBILITY_HINT =
  'Collect the remaining balance with contactless Tap to Pay';

/**
 * Complete-visit checkout CTA when Mark as paid is also shown (Apple 5.4, US Appendix C short form).
 * Long form for US is “Tap to Pay on iPhone”; short form is approved for multi-option checkout.
 */
export const TAP_TO_PAY_CHECKOUT_BUTTON_LABEL = 'Tap to Pay';
