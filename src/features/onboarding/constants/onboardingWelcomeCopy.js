import { i18n } from '../../../i18n';

/** Live copies — call at read time so language changes apply. */
export function getOnboardingWelcomeCopy() {
  return {
    title: i18n.t('onboarding.welcomeTitle'),
    body: i18n.t('onboarding.welcomeBody'),
    cta: i18n.t('onboarding.getStarted'),
  };
}
