import AsyncStorage from '@react-native-async-storage/async-storage';

export const CUSTOMER_APPOINTMENT_LINK_SEEN_KEY = 'servicelink.customerAppointmentLinkSeen';

export async function hasSeenCustomerAppointmentLink() {
  try {
    const value = await AsyncStorage.getItem(CUSTOMER_APPOINTMENT_LINK_SEEN_KEY);
    return value === '1';
  } catch {
    return false;
  }
}

export async function markCustomerAppointmentLinkSeen() {
  try {
    await AsyncStorage.setItem(CUSTOMER_APPOINTMENT_LINK_SEEN_KEY, '1');
  } catch {
    /* ignore */
  }
}
