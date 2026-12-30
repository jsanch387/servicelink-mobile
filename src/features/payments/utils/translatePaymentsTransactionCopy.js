import { i18n } from '../../../i18n';

const METHOD_KEYS = {
  'tap to pay': 'payments.tapToPay',
  'payment link': 'payments.paymentLink',
  cash: 'payments.methodCash',
  card: 'payments.methodCard',
  'payment app': 'payments.methodPaymentApp',
  other: 'payments.methodOther',
};

const STATUS_KEYS = {
  paid: 'payments.statusPaid',
  arrived: 'payments.statusArrived',
  refunded: 'payments.refunded',
  pending: 'payments.statusPending',
  'in transit': 'payments.statusInTransit',
  'on the way': 'payments.onTheWay',
  failed: 'payments.statusFailed',
  canceled: 'payments.statusCanceled',
  cancelled: 'payments.statusCanceled',
};

function translateKnownLabel(value, keys) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  const key = keys[raw.toLowerCase()];
  return key ? i18n.t(key) : raw;
}

/** Server method labels such as Card, Cash, Tap to pay. */
export function translatePaymentsMethodLabel(value) {
  return translateKnownLabel(value, METHOD_KEYS);
}

/** Server status labels such as Arrived, Refunded, Pending. */
export function translatePaymentsStatusLabel(value) {
  return translateKnownLabel(value, STATUS_KEYS);
}
