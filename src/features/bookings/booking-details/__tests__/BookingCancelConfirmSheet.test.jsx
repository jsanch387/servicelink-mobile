import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithProviders } from '../../../home/__tests__/testUtils';
import { BookingCancelConfirmSheet } from '../components/BookingCancelConfirmSheet';

describe('BookingCancelConfirmSheet', () => {
  it('confirms a simple cancel', () => {
    const onConfirm = jest.fn();
    renderWithProviders(
      <BookingCancelConfirmSheet visible onConfirm={onConfirm} onRequestClose={jest.fn()} />,
    );

    expect(screen.getByText('Cancel booking?')).toBeTruthy();
    expect(screen.getByText('This will mark the booking as cancelled.')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Cancel booking' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
