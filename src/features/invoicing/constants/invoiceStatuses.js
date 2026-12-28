import { i18n } from '../../../i18n';

export const INVOICE_STATUS = {
  DRAFT: 'draft',
  SENT: 'sent',
  PAID: 'paid',
  /** Database value on `public.invoices`. */
  VOID: 'void',
  /** Design fixtures still use this spelling. */
  VOIDED: 'voided',
};

export function getInvoiceStatusLabelMap() {
  return {
    [INVOICE_STATUS.DRAFT]: i18n.t('invoices.filterDraft'),
    [INVOICE_STATUS.SENT]: i18n.t('invoices.filterSent'),
    [INVOICE_STATUS.PAID]: i18n.t('invoices.filterPaid'),
    [INVOICE_STATUS.VOID]: i18n.t('invoices.voided'),
    [INVOICE_STATUS.VOIDED]: i18n.t('invoices.voided'),
  };
}

export const INVOICE_STATUS_LABEL = getInvoiceStatusLabelMap();

export const INVOICE_FILTER = {
  ALL: 'all',
  DRAFT: 'draft',
  SENT: 'sent',
  PAID: 'paid',
};

export function getInvoiceFilterOptions() {
  return [
    { key: INVOICE_FILTER.ALL, label: i18n.t('common.all') },
    { key: INVOICE_FILTER.DRAFT, label: i18n.t('invoices.filterDraft') },
    { key: INVOICE_FILTER.SENT, label: i18n.t('invoices.filterSent') },
    { key: INVOICE_FILTER.PAID, label: i18n.t('invoices.filterPaid') },
  ];
}

export const INVOICE_FILTER_OPTIONS = getInvoiceFilterOptions();
