import { i18n } from '../../../i18n';

export function getTapToPayHowItWorksCopy() {
  return {
    cardTitle: i18n.t('tapToPay.title'),
    cardLeadSetup: i18n.t('tapToPay.cardLeadSetup'),
    cardLeadReady: i18n.t('tapToPay.cardLeadReady'),
    cardBody: i18n.t('tapToPay.cardBody'),
    howItWorksLabel: i18n.t('common.howItWorks'),
    sheetTitle: i18n.t('tapToPay.howItWorksSheet'),
    intro: i18n.t('tapToPay.howIntro'),
    steps: [
      i18n.t('tapToPay.howStep1'),
      i18n.t('tapToPay.howStep2'),
      i18n.t('tapToPay.howStep3'),
      i18n.t('tapToPay.howStep4'),
    ],
    dismissLabel: i18n.t('common.gotIt'),
    viewDemoLabel: i18n.t('tapToPay.viewDemo'),
    viewDemoHint: i18n.t('tapToPay.viewDemoHint'),
  };
}

/** Payments card — section title. */
export const TAP_TO_PAY_PAYMENTS_CARD_TITLE = i18n.t('tapToPay.title');

/** Payments card — short lead (≤5 words), not yet enabled. */
export const TAP_TO_PAY_PAYMENTS_CARD_LEAD_SETUP = i18n.t('tapToPay.cardLeadSetup');

/** Payments card — short lead (≤5 words), enabled. */
export const TAP_TO_PAY_PAYMENTS_CARD_LEAD_READY = i18n.t('tapToPay.cardLeadReady');

/** Payments card — one-line summary. */
export const TAP_TO_PAY_PAYMENTS_CARD_BODY = i18n.t('tapToPay.cardBody');

/** Payments card — opens the in-app ServiceLink explainer (not Apple’s reader guide). */
export const TAP_TO_PAY_HOW_IT_WORKS_LABEL = i18n.t('common.howItWorks');

/** Bottom sheet title. */
export const TAP_TO_PAY_HOW_IT_WORKS_SHEET_TITLE = i18n.t('tapToPay.howItWorksSheet');

/** Intro line above the steps. */
export const TAP_TO_PAY_HOW_IT_WORKS_INTRO = i18n.t('tapToPay.howIntro');

/** Ordered steps explaining the ServiceLink flow. */
export const TAP_TO_PAY_HOW_IT_WORKS_STEPS = [
  i18n.t('tapToPay.howStep1'),
  i18n.t('tapToPay.howStep2'),
  i18n.t('tapToPay.howStep3'),
  i18n.t('tapToPay.howStep4'),
];

export const TAP_TO_PAY_HOW_IT_WORKS_DISMISS_LABEL = i18n.t('common.gotIt');

/** Opens Apple’s ProximityReader “How to Tap” guide (merchant education). */
export const TAP_TO_PAY_VIEW_DEMO_LABEL = i18n.t('tapToPay.viewDemo');

/** Shown above the demo button inside the how-it-works sheet. */
export const TAP_TO_PAY_VIEW_DEMO_HINT = i18n.t('tapToPay.viewDemoHint');
