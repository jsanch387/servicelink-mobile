import { screen } from '@testing-library/react-native';
import { renderWithProviders } from '../../../home/__tests__/testUtils';
import { BookingDetailsHero } from '../components/BookingDetailsHero';

describe('BookingDetailsHero', () => {
  it('shows Confirmed for a confirmed visit', () => {
    renderWithProviders(<BookingDetailsHero date="Wed, Dec 30" status="confirmed" />);
    expect(screen.getByLabelText('Confirmed')).toBeTruthy();
  });

  it('shows Deposit due when the deposit is unpaid', () => {
    renderWithProviders(<BookingDetailsHero date="Wed, Dec 30" depositDue status="confirmed" />);
    expect(screen.getByLabelText('Deposit due')).toBeTruthy();
    expect(screen.queryByLabelText('Confirmed')).toBeNull();
  });

  it('shows Refunded under Canceled after a deposit refund', () => {
    renderWithProviders(
      <BookingDetailsHero
        cancelOutcome="refunded"
        date="Wed, Dec 30"
        status="cancelled"
        subtitle="10:00 AM · 1 hr"
      />,
    );
    expect(screen.getByLabelText('Canceled')).toBeTruthy();
    expect(screen.getByLabelText('Refunded')).toBeTruthy();
    expect(screen.getByText('10:00 AM · 1 hr')).toBeTruthy();
  });
});
