import { fireEvent, screen } from '@testing-library/react-native';
import { CustomerAppointmentLinkSheet } from '../components/CustomerAppointmentLinkSheet';
import { renderWithProviders } from '../../../home/__tests__/testUtils';

describe('CustomerAppointmentLinkSheet', () => {
  it('shows the customer page preview and dismisses with Got it', () => {
    const onDismiss = jest.fn();
    renderWithProviders(<CustomerAppointmentLinkSheet visible onDismiss={onDismiss} />);

    expect(screen.getByText('Customers get a link')).toBeTruthy();
    expect(
      screen.getByText(
        'When an appointment is created, they can come back to view details, track status, add it to the calendar, and pay deposits.',
      ),
    ).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Got it'));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
