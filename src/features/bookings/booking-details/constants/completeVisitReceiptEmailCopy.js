import { i18n } from '../../../../i18n';

export function getCompleteVisitReceiptContactCopy() {
  return {
    needed: i18n.t('bookings.complete.emailOrPhoneNeeded'),
    ctaDetail: i18n.t('bookings.complete.tapToPayReceiptInfo'),
    addLink: i18n.t('bookings.complete.addEmailOrPhone'),
    dialogTitle: i18n.t('bookings.complete.addContactInfo'),
    dialogSubtitle: i18n.t('bookings.complete.addContactSubtitle'),
    emailPlaceholder: 'customer@email.com',
    phonePlaceholder: '(555) 555-5555',
    saveLabel: i18n.t('common.save'),
    invalidToast: i18n.t('bookings.complete.invalidContact'),
    saveErrorToast: i18n.t('bookings.complete.couldNotSaveContact'),
  };
}

export const COMPLETE_VISIT_RECEIPT_CONTACT_NEEDED = i18n.t(
  'bookings.complete.emailOrPhoneNeeded',
);

export const COMPLETE_VISIT_RECEIPT_CONTACT_CTA_DETAIL = i18n.t(
  'bookings.complete.tapToPayReceiptInfo',
);

export const COMPLETE_VISIT_RECEIPT_CONTACT_ADD_LINK = i18n.t(
  'bookings.complete.addEmailOrPhone',
);

export const COMPLETE_VISIT_RECEIPT_CONTACT_DIALOG_TITLE = i18n.t(
  'bookings.complete.addContactInfo',
);

export const COMPLETE_VISIT_RECEIPT_CONTACT_DIALOG_SUBTITLE = i18n.t(
  'bookings.complete.addContactSubtitle',
);

export const COMPLETE_VISIT_RECEIPT_EMAIL_PLACEHOLDER = 'customer@email.com';

export const COMPLETE_VISIT_RECEIPT_PHONE_PLACEHOLDER = '(555) 555-5555';

export const COMPLETE_VISIT_RECEIPT_CONTACT_SAVE_LABEL = i18n.t('common.save');

export const COMPLETE_VISIT_RECEIPT_CONTACT_INVALID_TOAST = i18n.t(
  'bookings.complete.invalidContact',
);

export const COMPLETE_VISIT_RECEIPT_CONTACT_SAVE_ERROR_TOAST = i18n.t(
  'bookings.complete.couldNotSaveContact',
);

/** @deprecated Use {@link COMPLETE_VISIT_RECEIPT_CONTACT_NEEDED}. */
export const COMPLETE_VISIT_RECEIPT_EMAIL_NEEDED = COMPLETE_VISIT_RECEIPT_CONTACT_NEEDED;

/** @deprecated Use {@link COMPLETE_VISIT_RECEIPT_CONTACT_CTA_DETAIL}. */
export const COMPLETE_VISIT_RECEIPT_EMAIL_CTA_DETAIL = COMPLETE_VISIT_RECEIPT_CONTACT_CTA_DETAIL;

/** @deprecated Use {@link COMPLETE_VISIT_RECEIPT_CONTACT_ADD_LINK}. */
export const COMPLETE_VISIT_RECEIPT_EMAIL_ADD_LINK = COMPLETE_VISIT_RECEIPT_CONTACT_ADD_LINK;

/** @deprecated Use {@link COMPLETE_VISIT_RECEIPT_EMAIL_DIALOG_TITLE}. */
export const COMPLETE_VISIT_RECEIPT_EMAIL_DIALOG_TITLE =
  COMPLETE_VISIT_RECEIPT_CONTACT_DIALOG_TITLE;

/** @deprecated Use {@link COMPLETE_VISIT_RECEIPT_CONTACT_DIALOG_SUBTITLE}. */
export const COMPLETE_VISIT_RECEIPT_EMAIL_DIALOG_SUBTITLE =
  COMPLETE_VISIT_RECEIPT_CONTACT_DIALOG_SUBTITLE;

/** @deprecated Use {@link COMPLETE_VISIT_RECEIPT_CONTACT_SAVE_LABEL}. */
export const COMPLETE_VISIT_RECEIPT_EMAIL_SAVE_LABEL = COMPLETE_VISIT_RECEIPT_CONTACT_SAVE_LABEL;

/** @deprecated Use {@link COMPLETE_VISIT_RECEIPT_CONTACT_INVALID_TOAST}. */
export const COMPLETE_VISIT_RECEIPT_EMAIL_INVALID_TOAST =
  COMPLETE_VISIT_RECEIPT_CONTACT_INVALID_TOAST;

/** @deprecated Use {@link COMPLETE_VISIT_RECEIPT_CONTACT_SAVE_ERROR_TOAST}. */
export const COMPLETE_VISIT_RECEIPT_EMAIL_SAVE_ERROR_TOAST =
  COMPLETE_VISIT_RECEIPT_CONTACT_SAVE_ERROR_TOAST;
