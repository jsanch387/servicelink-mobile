import { i18n } from '../../../i18n';

/**
 * Confirmation line after a quote send. Names only the channels that went out.
 *
 * @param {{ emailSent?: boolean; smsSent?: boolean }} [result]
 * @returns {string}
 */
export function quoteSendConfirmationBody(result = {}) {
  const emailed = Boolean(result.emailSent);
  const texted = Boolean(result.smsSent);
  if (emailed && texted) return i18n.t('quotes.weveEmailedAndTextedQuote');
  if (emailed) return i18n.t('quotes.weveEmailedQuote');
  if (texted) return i18n.t('quotes.weveTextedQuote');
  return i18n.t('quotes.weveSentQuote');
}
