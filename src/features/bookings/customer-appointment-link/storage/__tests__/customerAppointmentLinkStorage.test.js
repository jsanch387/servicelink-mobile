import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CUSTOMER_APPOINTMENT_LINK_SEEN_KEY,
  hasSeenCustomerAppointmentLink,
  markCustomerAppointmentLinkSeen,
} from '../customerAppointmentLinkStorage';

describe('customerAppointmentLinkStorage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('starts unseen', async () => {
    await expect(hasSeenCustomerAppointmentLink()).resolves.toBe(false);
  });

  it('marks seen after dismiss', async () => {
    await markCustomerAppointmentLinkSeen();
    await expect(AsyncStorage.getItem(CUSTOMER_APPOINTMENT_LINK_SEEN_KEY)).resolves.toBe('1');
    await expect(hasSeenCustomerAppointmentLink()).resolves.toBe(true);
  });
});
