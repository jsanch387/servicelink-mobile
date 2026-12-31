import { screen } from '@testing-library/react-native';
import { renderWithProviders } from '../../../home/__tests__/testUtils';
import { AppointmentConfirmedStep } from '../steps/AppointmentConfirmedStep';

describe('AppointmentConfirmedStep', () => {
  it('shows confirmed copy by default', () => {
    renderWithProviders(<AppointmentConfirmedStep />);

    expect(screen.getByText('Appointment confirmed')).toBeTruthy();
    expect(screen.getByText("It's on your calendar.")).toBeTruthy();
  });

  it('shows pending copy after a deposit request', () => {
    renderWithProviders(<AppointmentConfirmedStep depositRequested />);

    expect(screen.getByText('Appointment pending')).toBeTruthy();
    expect(screen.getByText('Deposit has been requested')).toBeTruthy();
  });
});
