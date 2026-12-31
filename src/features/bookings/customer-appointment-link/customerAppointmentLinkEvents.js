import { DeviceEventEmitter } from 'react-native';

export const CUSTOMER_APPOINTMENT_LINK_REQUEST_EVENT =
  'servicelink.customerAppointmentLink.request';

/** Ask the main-tab bootstrap to show the sheet if the user has not seen it yet. */
export function requestCustomerAppointmentLinkSheet() {
  DeviceEventEmitter.emit(CUSTOMER_APPOINTMENT_LINK_REQUEST_EVENT);
}
