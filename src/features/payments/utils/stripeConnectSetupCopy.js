import { i18n } from '../../../i18n';

/** One-line subheading under “Set up payments” (first-time Connect). */
export function getStripeConnectSetupMarketingDescription() {
  return i18n.t('payments.connectMarketing');
}

export const STRIPE_CONNECT_SETUP_MARKETING_DESCRIPTION = i18n.t('payments.connectMarketing');

/**
 * Card headline / body / button labels for `PaymentsStripeConnectSetupCard`.
 *
 * @param {{ stripe_account_id?: string | null; onboarding_status?: string | null } | null | undefined} account
 * @param {{ title: string; body: string; cta: string }} copy - from {@link getStripeConnectSetupCopy}
 */
export function resolveStripeConnectSetupPresentation(account, copy) {
  const status = String(account?.onboarding_status ?? '').toLowerCase();
  const stripeId = account?.stripe_account_id;

  if (status === 'restricted') {
    return {
      title: copy.title,
      description: copy.body,
      buttonTitle: copy.cta,
    };
  }

  if (!stripeId) {
    return {
      title: i18n.t('payments.setUpPayments'),
      description: i18n.t('payments.connectMarketing'),
      buttonTitle: i18n.t('payments.connectWithStripe'),
    };
  }

  return {
    title: i18n.t('payments.setUpPayments'),
    description: i18n.t('payments.finishOnboardingPayouts'),
    buttonTitle: copy.cta,
  };
}

/**
 * UX lines for Pro Stripe Connect setup (matches resume vs first-time flavor).
 *
 * @param {{ stripe_account_id?: string | null; onboarding_status?: string | null } | null | undefined} account
 * @returns {{ title: string; body: string; cta: string }}
 */
export function getStripeConnectSetupCopy(account) {
  const stripeId = account?.stripe_account_id;
  const status = String(account?.onboarding_status ?? '').toLowerCase();

  if (!stripeId) {
    return {
      title: i18n.t('payments.getStartedWithStripe'),
      body: i18n.t('payments.connectBody'),
      cta: i18n.t('payments.continueWithStripe'),
    };
  }

  if (status === 'restricted') {
    return {
      title: i18n.t('payments.stripeNeedsAttention'),
      body: i18n.t('payments.restrictedBody'),
      cta: i18n.t('payments.continueInStripe'),
    };
  }

  return {
    title: i18n.t('payments.finishStripeSetup'),
    body: i18n.t('payments.resumeBody'),
    cta: i18n.t('payments.resumeStripeSetup'),
  };
}
