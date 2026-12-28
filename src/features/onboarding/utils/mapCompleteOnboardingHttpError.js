import { i18n } from '../../../i18n';

/**
 * User-facing copy for `POST /api/onboarding-v2/complete` failures.
 *
 * @param {number} httpStatus
 * @param {string | null | undefined} serverMessage
 * @returns {string}
 */
export function mapCompleteOnboardingHttpError(httpStatus, serverMessage) {
  const fromServer = serverMessage?.trim() || null;

  if (httpStatus === 401) {
    return i18n.t('onboarding.sessionExpiredActivate');
  }
  if (httpStatus === 400) {
    return fromServer || i18n.t('onboarding.couldNotFinishSetup');
  }
  if (httpStatus === 500) {
    return fromServer || i18n.t('onboarding.somethingWentWrongOnOurSide');
  }
  if (httpStatus === 0) {
    return fromServer || i18n.t('onboarding.couldNotReachCheckConnection');
  }
  if (httpStatus === 404) {
    return fromServer || i18n.t('onboarding.setupUnavailable');
  }

  return fromServer || i18n.t('onboarding.couldNotActivateRetry');
}
