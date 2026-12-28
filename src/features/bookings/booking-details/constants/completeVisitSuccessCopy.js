import { i18n } from '../../../../i18n';
import { getCompleteVisitSuccessDetail } from './completeVisitNotificationCopy';

/**
 * @returns {{ title: string; detail: string }}
 */
export function getCompleteVisitSuccessCopy() {
  return {
    title: i18n.t('bookings.complete.successTitle'),
    detail: getCompleteVisitSuccessDetail(),
  };
}
