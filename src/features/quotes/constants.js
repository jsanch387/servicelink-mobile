import { i18n } from '../../i18n';

/** Route / mock param: inbound quote request vs sent quote. */
export const QUOTE_DETAIL_KIND_REQUEST = 'request';
export const QUOTE_DETAIL_KIND_SENT = 'sent';

export const QUOTES_FILTER_REQUEST = 'request';
export const QUOTES_FILTER_SENT = 'sent';
export const QUOTES_FILTER_APPROVED = 'approved';

/** Inbox filters by quote lifecycle. */
export function getQuotesFilterOptions() {
  return [
    { key: QUOTES_FILTER_REQUEST, label: i18n.t('quotes.filterRequested') },
    { key: QUOTES_FILTER_SENT, label: i18n.t('quotes.filterSent') },
    { key: QUOTES_FILTER_APPROVED, label: i18n.t('quotes.filterApproved') },
  ];
}

/** Shown when detail fetch finds no row (deleted, stale list, or sync delay). */
export function getQuoteDetailNotFoundUserMessage() {
  return i18n.t('quotes.notInInbox');
}

/** Technical errors (network, RLS) — keep separate from “gone” copy. */
export function getQuoteDetailLoadFailedUserMessage() {
  return i18n.t('quotes.couldNotOpen');
}
