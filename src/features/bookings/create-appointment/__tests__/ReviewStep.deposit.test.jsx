import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithProviders } from '../../../home/__tests__/testUtils';
import { ReviewStep } from '../steps/ReviewStep';

const baseProps = {
  selectedService: { name: 'Detail', priceLabel: '$85' },
  selectedPricingOption: { label: 'Standard', priceLabel: '$85' },
  serviceAddons: [],
  selectedAddonIds: [],
  selectedDateKey: null,
  selectedTime: null,
  customer: { fullName: 'Ada Lovelace', phone: '', email: '' },
  address: { street: '1 Main', unit: '', city: 'Austin', state: 'TX', zip: '78701' },
  vehicle: { year: '', make: '', model: '' },
  notes: '',
  totalDurationMinutes: 60,
  jobs: [{ localId: 'j1', serviceName: 'Detail', priceLabel: '$85', addonRows: [] }],
};

describe('ReviewStep require deposit', () => {
  it('shows the toggle and lets the owner turn it on', () => {
    const onRequireDepositChange = jest.fn();
    renderWithProviders(
      <ReviewStep
        {...baseProps}
        showRequireDeposit
        requireDeposit={false}
        requireDepositPreviewCents={2500}
        onRequireDepositChange={onRequireDepositChange}
      />,
    );

    expect(screen.getByText('Require a deposit')).toBeTruthy();
    expect(screen.queryByText('$25.00')).toBeNull();

    fireEvent(screen.getByLabelText('Require a deposit'), 'valueChange', true);
    expect(onRequireDepositChange).toHaveBeenCalledWith(true);
  });

  it('shows the shop deposit amount after the toggle is on', () => {
    renderWithProviders(
      <ReviewStep
        {...baseProps}
        showRequireDeposit
        requireDeposit
        requireDepositPreviewCents={2500}
      />,
    );

    expect(screen.getByText('$25.00')).toBeTruthy();
  });

  it('keeps the toggle locked and shows the lock message', () => {
    renderWithProviders(
      <ReviewStep
        {...baseProps}
        showRequireDeposit
        requireDepositDisabled
        requireDepositLockReason="depositsOff"
        requireDepositPreviewCents={2500}
      />,
    );

    expect(screen.getByText('Require a deposit')).toBeTruthy();
    expect(screen.getByText('Turn on deposits.')).toBeTruthy();
    expect(screen.queryByText('$25.00')).toBeNull();
  });

  it('hides the toggle on a membership visit', () => {
    renderWithProviders(
      <ReviewStep
        {...baseProps}
        isMembershipVisit
        showRequireDeposit
        requireDepositPreviewCents={2500}
      />,
    );

    expect(screen.queryByText('Require a deposit')).toBeNull();
  });
});
