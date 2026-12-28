import { i18n } from '../../../i18n';

/** UI-only keys for “How customers pay” — wire to API later. */
export const CUSTOMER_PAYMENT_METHOD = {
  IN_PERSON_ONLY: 'in_person_only',
  IN_APP_ONLY: 'in_app_only',
  CUSTOMER_CHOOSES: 'customer_chooses',
};

export function getCustomerPaymentMethodOptions() {
  return [
    {
      id: CUSTOMER_PAYMENT_METHOD.IN_PERSON_ONLY,
      title: i18n.t('payments.inPersonOnly'),
      description: i18n.t('payments.inPersonOnlyBody'),
    },
    {
      id: CUSTOMER_PAYMENT_METHOD.IN_APP_ONLY,
      title: i18n.t('payments.inAppOnly'),
      description: i18n.t('payments.inAppOnlyBody'),
    },
    {
      id: CUSTOMER_PAYMENT_METHOD.CUSTOMER_CHOOSES,
      title: i18n.t('payments.customerChooses'),
      description: i18n.t('payments.customerChoosesBody'),
    },
  ];
}

export const CUSTOMER_PAYMENT_METHOD_OPTIONS = getCustomerPaymentMethodOptions();
