import { getBookingLinkRequestQuoteOwnerHintCopy } from '../bookingLinkQuotePreviewCopy';

describe('getBookingLinkRequestQuoteOwnerHintCopy', () => {
  it('explains customers use Request Quote on the booking link', () => {
    const copy = getBookingLinkRequestQuoteOwnerHintCopy();
    expect(copy.message).toMatch(/customers can request a quote/i);
    expect(copy.message).toMatch(/booking link/i);
    expect(copy.message).toMatch(/for them/i);
  });
});
