import { Alert } from 'react-native';
import { i18n } from '../../../i18n';

export function getDeleteInvoiceConfirmMessage() {
  return i18n.t('invoices.deleteConfirmMessage', {
    defaultValue:
      "This can't be undone. The link you sent your customer will stop working. If they paid by card, that charge is not refunded.",
  });
}

export const DELETE_INVOICE_CONFIRM_MESSAGE = getDeleteInvoiceConfirmMessage();

/**
 * @param {() => void} onConfirm
 */
export function confirmDeleteInvoice(onConfirm) {
  Alert.alert(i18n.t('invoices.deleteThisInvoice'), getDeleteInvoiceConfirmMessage(), [
    { text: i18n.t('common.cancel'), style: 'cancel' },
    { text: i18n.t('invoices.deleteInvoice'), style: 'destructive', onPress: onConfirm },
  ]);
}
