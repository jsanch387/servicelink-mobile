export const CUSTOMER_FILTER_ALL = 'all';
export const CUSTOMER_FILTER_NEW = 'new';
export const CUSTOMER_FILTER_RETURNING = 'returning';
export const CUSTOMER_FILTER_DUE = 'due';
export const NEEDS_ATTENTION_DAYS = 90;

/** Initial / incremental page size for the customers list UI (client-side window). */
export const CUSTOMERS_LIST_PAGE_SIZE = 40;

export const CUSTOMER_FILTER_OPTIONS = [
  { key: CUSTOMER_FILTER_ALL, label: 'All', labelKey: 'common.all' },
  { key: CUSTOMER_FILTER_NEW, label: 'New', labelKey: 'customers.filterNew' },
  { key: CUSTOMER_FILTER_RETURNING, label: 'Returning', labelKey: 'customers.filterReturning' },
  { key: CUSTOMER_FILTER_DUE, label: 'Due', labelKey: 'customers.filterDue' },
];
