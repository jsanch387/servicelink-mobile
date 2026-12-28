import { i18n } from '../../../i18n';

/** Live copy — call at read time so language changes apply. */
export function getQuotesHowItWorksCopy() {
  return {
    title: i18n.t('quotes.howQuotesWork'),
    linkLabel: i18n.t('common.howItWorks'),
    dismissLabel: i18n.t('common.gotIt'),
    intro: i18n.t('quotes.howIntro'),
    optionalNote: i18n.t('quotes.tapPlusAnytime'),
    items: [
      {
        icon: 'chatbubble-ellipses-outline',
        title: i18n.t('quotes.customersCanAsk'),
        body: i18n.t('quotes.customersCanAskBody'),
      },
      {
        icon: 'document-text-outline',
        title: i18n.t('quotes.youSendAQuote'),
        body: i18n.t('quotes.youSendAQuoteBody'),
      },
      {
        icon: 'calendar-outline',
        title: i18n.t('quotes.theyAcceptToBook'),
        body: i18n.t('quotes.theyAcceptToBookBody'),
      },
    ],
  };
}

export const QUOTES_HOW_IT_WORKS_TITLE = i18n.t('quotes.howQuotesWork');
export const QUOTES_HOW_IT_WORKS_LINK_LABEL = i18n.t('common.howItWorks');
export const QUOTES_HOW_IT_WORKS_DISMISS_LABEL = i18n.t('common.gotIt');
export const QUOTES_HOW_IT_WORKS_INTRO = i18n.t('quotes.howIntro');
export const QUOTES_HOW_IT_WORKS_OPTIONAL_NOTE = i18n.t('quotes.tapPlusAnytime');
export const QUOTES_HOW_IT_WORKS_ITEMS = getQuotesHowItWorksCopy().items;
