import { i18n } from '../../../i18n';
/**
 * @param {number} httpStatus
 * @param {string | null} serverMessage
 * @param {'booking' | 'merchant'} [scope='booking']
 * @returns {string}
 */
export function mapTapToPayHttpError(httpStatus, serverMessage, scope = 'booking') {
  const fallback = serverMessage?.trim() || null;
  const merchant = scope === 'merchant';
  switch (httpStatus) {
    case 400:
      return (
        fallback ||
        (merchant ? i18n.t('errors.enterAmountGreaterThanZero') : i18n.t('errors.nothingToCollect'))
      );
    case 401:
      return fallback || i18n.t('errors.signInAgainCollectPayment');
    case 404:
      if (merchant) {
        return fallback || i18n.t('errors.businessProfileNotFound');
      }
      return fallback || i18n.t('errors.appointmentNotFound');
    case 409:
      return fallback || i18n.t('errors.markWorkDoneBeforeCollect');
    case 422:
      return fallback || i18n.t('errors.setupStripeTapToPay');
    case 429:
      return (
        fallback ||
        (merchant
          ? i18n.t('errors.tooManyTapToPayRequests')
          : i18n.t('errors.sendingTooQuicklyShort'))
      );
    case 500:
      return (
        fallback ||
        (merchant
          ? i18n.t('errors.couldNotStartTapToPayRetry')
          : i18n.t('errors.couldNotStartTapToPayOrMarkPaid'))
      );
    case 0:
      return fallback || i18n.t('errors.networkError');
    default:
      return fallback || i18n.t('errors.couldNotStartTapToPayStatus', { status: httpStatus });
  }
}
