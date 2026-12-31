import { i18n } from '../../../../i18n';
import { openNativeSms } from '../../../../utils/openNativeSms';
import { phoneForSmsUri } from '../../../../utils/phone';

/**
 * Opens the native SMS app with the recipient prefilled.
 * @param {{ phone: string }} params
 */
export async function openCustomerCheckInSms({ phone }) {
  const addr = phoneForSmsUri(phone);
  await openNativeSms({
    address: addr,
    noAddressMessage: i18n.t('customers.addPhoneToText'),
    unsupportedMessage: i18n.t('customers.openSmsManually'),
  });
}
