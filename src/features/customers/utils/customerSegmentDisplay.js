import { i18n } from '../../../i18n';
import { CUSTOMER_FILTER_DUE, CUSTOMER_FILTER_NEW, CUSTOMER_FILTER_RETURNING } from '../constants';

export function customerSegmentLabel(segment) {
  if (segment === CUSTOMER_FILTER_NEW) {
    return i18n.t('customers.filterNew');
  }
  if (segment === CUSTOMER_FILTER_RETURNING) {
    return i18n.t('customers.filterReturning');
  }
  if (segment === CUSTOMER_FILTER_DUE) {
    return i18n.t('customers.filterDue');
  }
  return i18n.t('common.customer');
}

export function customerSegmentColor(segment) {
  if (segment === CUSTOMER_FILTER_RETURNING) {
    return '#34d399';
  }
  if (segment === CUSTOMER_FILTER_DUE) {
    return '#fcd34d';
  }
  return '#38bdf8';
}
