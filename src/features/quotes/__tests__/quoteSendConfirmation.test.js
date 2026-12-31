import { i18n } from '../../../i18n';
import { quoteSendConfirmationBody } from '../utils/quoteSendConfirmation';

describe('quoteSendConfirmationBody', () => {
  it('names both channels when the quote was emailed and texted', () => {
    expect(quoteSendConfirmationBody({ emailSent: true, smsSent: true })).toBe(
      i18n.t('quotes.weveEmailedAndTextedQuote'),
    );
  });

  it('names email when that is the only channel', () => {
    expect(quoteSendConfirmationBody({ emailSent: true, smsSent: false })).toBe(
      i18n.t('quotes.weveEmailedQuote'),
    );
  });

  it('names a text when that is the only channel', () => {
    expect(quoteSendConfirmationBody({ emailSent: false, smsSent: true })).toBe(
      i18n.t('quotes.weveTextedQuote'),
    );
  });
});
