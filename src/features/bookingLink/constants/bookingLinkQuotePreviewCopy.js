import { i18n } from '../../../i18n';

/** Live copy — call at read time so language changes apply. */
export function getBookingLinkQuotePreviewCopy() {
  return {
    buttonLabel: i18n.t('bookingLink.requestQuote'),
    ownerHint: i18n.t('bookingLink.requestQuoteOwnerHint'),
  };
}

/** Owner preview — tapping Request Quote on their own booking link profile. */
export function getBookingLinkRequestQuoteOwnerHintCopy() {
  return {
    title: i18n.t('bookingLink.requestQuote'),
    message: i18n.t('bookingLink.requestQuoteOwnerHint'),
    dismissLabel: i18n.t('common.gotIt'),
  };
}

export const BOOKING_LINK_QUOTE_BUTTON_LABEL = i18n.t('bookingLink.requestQuote');
export const BOOKING_LINK_QUOTE_OWNER_HINT = i18n.t('bookingLink.requestQuoteOwnerHint');
