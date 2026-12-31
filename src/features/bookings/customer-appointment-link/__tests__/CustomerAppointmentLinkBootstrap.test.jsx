jest.unmock('../components/CustomerAppointmentLinkBootstrap');

import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { CustomerAppointmentLinkBootstrap } from '../components/CustomerAppointmentLinkBootstrap';
import { requestCustomerAppointmentLinkSheet } from '../customerAppointmentLinkEvents';
import {
  CUSTOMER_APPOINTMENT_LINK_SEEN_KEY,
  markCustomerAppointmentLinkSeen,
} from '../storage/customerAppointmentLinkStorage';
import { renderWithProviders } from '../../../home/__tests__/testUtils';

describe('CustomerAppointmentLinkBootstrap', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('shows the sheet on app open when unseen', async () => {
    renderWithProviders(<CustomerAppointmentLinkBootstrap />);

    expect(await screen.findByText('Customers get a link')).toBeTruthy();
  });

  it('stays hidden when already seen', async () => {
    await markCustomerAppointmentLinkSeen();
    renderWithProviders(<CustomerAppointmentLinkBootstrap />);

    await waitFor(() => {
      expect(screen.queryByText('Customers get a link')).toBeNull();
    });
  });

  it('marks the sheet seen after Got it', async () => {
    renderWithProviders(<CustomerAppointmentLinkBootstrap />);

    expect(await screen.findByText('Customers get a link')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Got it'));

    await waitFor(async () => {
      await expect(AsyncStorage.getItem(CUSTOMER_APPOINTMENT_LINK_SEEN_KEY)).resolves.toBe('1');
    });
    expect(screen.queryByText('Customers get a link')).toBeNull();
  });

  it('does not show again after create once seen', async () => {
    await markCustomerAppointmentLinkSeen();
    renderWithProviders(<CustomerAppointmentLinkBootstrap />);

    await waitFor(() => {
      expect(screen.queryByText('Customers get a link')).toBeNull();
    });

    requestCustomerAppointmentLinkSheet();

    await waitFor(() => {
      expect(screen.queryByText('Customers get a link')).toBeNull();
    });
  });

  it('shows after create when still unseen', async () => {
    renderWithProviders(<CustomerAppointmentLinkBootstrap />);

    expect(await screen.findByText('Customers get a link')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Got it'));
    await waitFor(() => {
      expect(screen.queryByText('Customers get a link')).toBeNull();
    });

    await AsyncStorage.clear();
    requestCustomerAppointmentLinkSheet();

    expect(await screen.findByText('Customers get a link')).toBeTruthy();
  });
});
