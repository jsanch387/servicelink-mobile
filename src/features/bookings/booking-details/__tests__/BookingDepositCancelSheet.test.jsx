import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithProviders } from '../../../home/__tests__/testUtils';
import { BookingDepositCancelSheet } from '../components/BookingDepositCancelSheet';

function renderSheet(props = {}) {
  return renderWithProviders(
    <BookingDepositCancelSheet
      amountLabel="$25.00"
      visible
      onConfirmRefund={jest.fn()}
      onKeepDeposit={jest.fn()}
      onRequestClose={jest.fn()}
      {...props}
    />,
  );
}

describe('BookingDepositCancelSheet', () => {
  it('asks whether to refund or keep the collected deposit', () => {
    renderSheet();

    expect(screen.getByText('Cancel booking?')).toBeTruthy();
    expect(
      screen.getByText('A $25.00 deposit is on this visit. Refund it, or keep it and cancel.'),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Refund $25.00' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Keep deposit and cancel' })).toBeTruthy();
  });

  it('shows the refund amount on the second confirm', () => {
    const onConfirmRefund = jest.fn();
    renderSheet({ onConfirmRefund });

    fireEvent.press(screen.getByRole('button', { name: 'Refund $25.00' }));

    expect(screen.getByText('Refund deposit?')).toBeTruthy();
    expect(
      screen.getByText('This refunds $25.00 to the customer and cancels the appointment.'),
    ).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Refund and cancel' }));
    expect(onConfirmRefund).toHaveBeenCalledTimes(1);
  });

  it('returns to the choice step from Back', () => {
    renderSheet();

    fireEvent.press(screen.getByRole('button', { name: 'Refund $25.00' }));
    fireEvent.press(screen.getByRole('button', { name: 'Back' }));

    expect(screen.getByText('Cancel booking?')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Keep deposit and cancel' })).toBeTruthy();
  });

  it('calls keep deposit from the first step', () => {
    const onKeepDeposit = jest.fn();
    renderSheet({ onKeepDeposit });

    fireEvent.press(screen.getByRole('button', { name: 'Keep deposit and cancel' }));
    expect(onKeepDeposit).toHaveBeenCalledTimes(1);
  });

  it('shows the server error on the refund confirm', () => {
    renderSheet({ error: 'Refund failed' });

    fireEvent.press(screen.getByRole('button', { name: 'Refund $25.00' }));
    expect(screen.getByText('Refund failed')).toBeTruthy();
  });
});
