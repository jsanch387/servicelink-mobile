import { i18n } from '../../../../i18n';

/**
 * @param {string | null | undefined} method
 */
export function getSessionPaymentMethodLabel(method) {
  switch (
    String(method ?? '')
      .trim()
      .toLowerCase()
  ) {
    case 'tap_to_pay':
      return i18n.t('tapToPay.title', { defaultValue: 'Tap to Pay' });
    case 'cash':
      return i18n.t('bookings.complete.cash');
    case 'payment_app':
      return i18n.t('bookings.complete.paymentApp');
    default:
      return i18n.t('bookings.complete.other');
  }
}

/**
 * Receipt-style row label for price breakdown (matches Complete visit sheet).
 *
 * @param {string | null | undefined} method
 */
export function getSessionPaymentRowLabel(method) {
  switch (
    String(method ?? '')
      .trim()
      .toLowerCase()
  ) {
    case 'tap_to_pay':
      return i18n.t('tapToPay.paidWithCard');
    case 'cash':
      return i18n.t('bookings.complete.paidInCash');
    case 'payment_app':
      return i18n.t('bookings.complete.paidViaPaymentApp');
    default:
      return i18n.t('bookings.complete.paidOther');
  }
}
