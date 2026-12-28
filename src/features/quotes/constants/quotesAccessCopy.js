import { i18n } from '../../../i18n';

/**
 * Copy when quote requests need Pro. Subscribe on the website — no in-app purchase.
 * Live getters so language changes apply.
 */
export const quotesAcceptRequestsAccessCopy = {
  get cardTitle() {
    return i18n.t('quotes.acceptRequests');
  },
  get cardSubtitle() {
    return i18n.t('quotes.acceptRequestsSubtitle');
  },
  get cardHint() {
    return i18n.t('quotes.subscribeHint');
  },
  get alertTitle() {
    return i18n.t('quotes.quoteRequests');
  },
  get alertMessage() {
    return i18n.t('quotes.quoteRequestsAlert');
  },
  get inlineAction() {
    return i18n.t('quotes.subscribeOnWebsite');
  },
};
