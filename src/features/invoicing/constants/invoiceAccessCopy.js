import { i18n } from '../../../i18n';

/** App Store–safe copy when invoices require Pro. Subscribe continues on the web. */
export function getInvoicesWebAccessCopy() {
  return {
    title: i18n.t('invoices.sendInvoices'),
    subtitle: i18n.t('invoices.webAccessSubtitle'),
    cta: i18n.t('common.subscribeOnWeb'),
    sectionLabel: i18n.t('invoices.whatYouGet'),
    benefits: [
      { lead: i18n.t('invoices.billACustomer'), rest: i18n.t('invoices.billACustomerRest') },
      { lead: i18n.t('invoices.getPaid'), rest: i18n.t('invoices.getPaidRest') },
      { lead: i18n.t('invoices.keepARecord'), rest: i18n.t('invoices.keepARecordRest') },
    ],
  };
}

export const INVOICES_WEB_ACCESS_TITLE = i18n.t('invoices.sendInvoices');
export const INVOICES_WEB_ACCESS_SUBTITLE = i18n.t('invoices.webAccessSubtitle');
export const INVOICES_WEB_ACCESS_CTA = i18n.t('common.subscribeOnWeb');
export const INVOICES_WEB_ACCESS_SECTION_LABEL = i18n.t('invoices.whatYouGet');
export const INVOICES_WEB_ACCESS_BENEFITS = getInvoicesWebAccessCopy().benefits;
