import { fireEvent, screen } from '@testing-library/react-native';
import { APP_LANGUAGE_EN, APP_LANGUAGE_ES, i18n } from '../../../i18n';
import { BookingCard } from '../components/BookingCard';
import { renderWithProviders } from '../../home/__tests__/testUtils';

function makeBooking(overrides = {}) {
  return {
    id: 'b1',
    scheduled_date: '2026-04-24',
    start_time: '10:00:00',
    status: 'confirmed',
    service_name: 'Wash',
    customer_name: 'Jane Fuller',
    customer_vehicle_year: '2021',
    customer_vehicle_make: 'Tesla',
    customer_vehicle_model: 'Model 3',
    ...overrides,
  };
}

describe('BookingCard', () => {
  afterEach(async () => {
    await i18n.changeLanguage(APP_LANGUAGE_EN);
  });

  it('stacks the clock above AM on the appointment card', () => {
    renderWithProviders(<BookingCard booking={makeBooking()} />);

    expect(screen.getByText('10:00')).toBeTruthy();
    expect(screen.getByText('AM')).toBeTruthy();
    expect(screen.queryByText('10:00 AM')).toBeNull();
  });

  it('stacks the clock above a.m. when the app language is Spanish', async () => {
    await i18n.changeLanguage(APP_LANGUAGE_ES);
    renderWithProviders(<BookingCard booking={makeBooking()} />);

    expect(screen.getByText('10:00')).toBeTruthy();
    expect(screen.getByText('a.m.')).toBeTruthy();
    expect(screen.queryByText('10:00 a.m.')).toBeNull();
    expect(screen.queryByText('AM')).toBeNull();
  });

  it('calls onPress when card is pressed', () => {
    const onPress = jest.fn();
    renderWithProviders(<BookingCard booking={makeBooking()} onPress={onPress} />);

    fireEvent.press(screen.getByText('Jane Fuller'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('shows Requested for an appointment request', () => {
    renderWithProviders(<BookingCard booking={makeBooking({ status: 'requested' })} />);
    expect(screen.getByText('Requested')).toBeTruthy();
  });

  it('shows Deposit due instead of Confirmed when the deposit is unpaid', () => {
    renderWithProviders(
      <BookingCard
        booking={makeBooking({
          booking_payments: [
            {
              payment_status: 'awaiting_payment',
              paid_online_amount_cents: 0,
              required_online_amount_cents: 2500,
              remaining_amount_cents: 8500,
            },
          ],
        })}
      />,
    );
    expect(screen.getByText('Deposit due')).toBeTruthy();
    expect(screen.queryByText('Confirmed')).toBeNull();
  });

  it('shows vehicle line when vehicle fields are present', () => {
    renderWithProviders(<BookingCard booking={makeBooking()} />);
    expect(screen.getByText('2021 Tesla Model 3')).toBeTruthy();
  });

  it('shows base service name without pricing option tier', () => {
    renderWithProviders(
      <BookingCard booking={makeBooking({ service_name: 'Signature Shine — SUV' })} />,
    );
    expect(screen.getByText('Signature Shine')).toBeTruthy();
    expect(screen.queryByText('Signature Shine — SUV')).toBeNull();
  });

  it('shows +N more for multi-job appointments', () => {
    renderWithProviders(
      <BookingCard
        booking={makeBooking({
          service_name: 'Signature Shine — SUV',
          visit_job_count: 2,
          job_details: [
            { serviceName: 'Signature Shine', servicePriceOptionLabel: 'SUV' },
            { serviceName: 'Touch-up paint' },
          ],
        })}
      />,
    );
    expect(screen.getByText('Signature Shine +1 more')).toBeTruthy();
  });

  it('does not show the sealed visit length on the list card', () => {
    renderWithProviders(
      <BookingCard
        booking={makeBooking({
          status: 'completed',
          duration_minutes: 60,
          actual_duration_seconds: 11109,
        })}
      />,
    );
    expect(screen.queryByText('3:05:09')).toBeNull();
    expect(screen.queryByText('3 hrs 5 min 9 sec')).toBeNull();
    expect(screen.queryByText('1 hr')).toBeNull();
  });

  it('omits vehicle line when no vehicle fields', () => {
    renderWithProviders(
      <BookingCard
        booking={makeBooking({
          customer_vehicle_year: null,
          customer_vehicle_make: null,
          customer_vehicle_model: null,
        })}
      />,
    );
    expect(screen.queryByText(/Vehicle not provided/i)).toBeNull();
    expect(screen.queryByText('2021 Tesla Model 3')).toBeNull();
  });

  it('does not show who the job is assigned to', () => {
    renderWithProviders(
      <BookingCard
        booking={makeBooking({
          assigned_user_id: 'member-1',
          assigned_user_name: 'Jordan Lee',
          shop_can_assign: true,
        })}
      />,
    );
    expect(screen.queryByText('Jordan')).toBeNull();
    expect(screen.queryByText('Jordan Lee')).toBeNull();
    expect(screen.queryByText('Member')).toBeNull();
  });
});
