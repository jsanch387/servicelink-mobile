import * as WebBrowser from 'expo-web-browser';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { postStripeConnectOnboard } from '../api/postStripeConnectOnboard';
import { postStripeConnectSync } from '../api/postStripeConnectSync';
import { PaymentsScreen } from '../screens/PaymentsScreen';
import { renderWithProviders } from '../../home/__tests__/testUtils';
import { CUSTOMER_PAYMENT_METHOD } from '../constants/customerPaymentMethods';
import { DEPOSIT_AMOUNT_MODE } from '../constants/depositAmount';
import { PAYMENTS_SCREEN_TAB } from '../constants/paymentsScreenTabs';

const mockUsePaymentDashboardRead = jest.fn();
const mockUseSavePaymentSettings = jest.fn();
const mockSavePaymentSettings = jest.fn();
const mockUseSubscription = jest.fn();

jest.mock('../hooks/usePaymentDashboardRead', () => ({
  usePaymentDashboardRead: (...args) => mockUsePaymentDashboardRead(...args),
}));

jest.mock('../hooks/useSavePaymentSettings', () => ({
  useSavePaymentSettings: (...args) => mockUseSavePaymentSettings(...args),
}));

jest.mock('../hooks/usePaymentsTransactions', () => ({
  usePaymentsTransactions: () => ({
    balance: {
      availableCaption: 'Available',
      pendingCaption: 'On the way',
      availableLabel: '$0.00',
      pendingLabel: '$0.00',
    },
    items: [
      {
        id: 'txn_1',
        tone: 'in',
        title: 'Lights',
        subtitle: 'Jordan Lee · Tap to pay',
        amountLabel: '+$38.54',
        statusLabel: 'Paid',
        dateLabel: 'Aug 24',
        feeLabel: null,
        source: 'tap_to_pay',
      },
    ],
    hasMore: false,
    isLoading: false,
    isFetchingMore: false,
    errorMessage: null,
    refetch: jest.fn(),
    fetchMore: jest.fn(),
  }),
}));

jest.mock('../hooks/usePaymentsRevenue', () => ({
  usePaymentsRevenue: () => ({
    range: 'month',
    setRange: jest.fn(),
    summary: {
      collectedCents: 0,
      jobsPaid: 0,
      changePct: null,
      compareLabel: null,
      bars: [
        { key: 'w1', label: 'Wk 1', fullLabel: 'Week 1', cents: 0 },
        { key: 'w2', label: 'Wk 2', fullLabel: 'Week 2', cents: 0 },
      ],
    },
    isPending: false,
    isError: false,
    errorMessage: null,
    refetch: jest.fn(),
  }),
}));

jest.mock('../../subscription', () => ({
  useSubscription: (...args) => mockUseSubscription(...args),
}));

const mockUseAuth = jest.fn(() => ({
  user: { id: 'user-1', email: 'jesuss387@gmail.com' },
  session: { access_token: 'test-token' },
}));

jest.mock('../../auth', () => ({
  useAuth: () => mockUseAuth(),
}));

jest.mock('../../shop', () => ({
  useShopAccess: () => ({
    canManagePayments: true,
    isShopLoading: false,
  }),
  useLeaveWhenDenied: () => {},
}));

jest.mock('../../tap-to-pay/constants/tapToPayFeatureFlags', () => ({
  isTapToPayPlatformSupported: jest.fn(() => true),
  TAP_TO_PAY_USE_SERVER_APIS: true,
  TAP_TO_PAY_USE_TERMINAL_SDK: true,
  isTapToPayUiEnabled: jest.fn(() => true),
}));

const mockUseRoute = jest.fn(() => ({ params: {} }));

jest.mock('@react-navigation/native', () => {
  const R = require('react');
  return {
    useFocusEffect: (cb) => {
      R.useEffect(() => cb(), []);
    },
    useNavigation: () => ({
      navigate: jest.fn(),
    }),
    useRoute: () => mockUseRoute(),
  };
});

jest.mock('expo-web-browser', () => ({
  openBrowserAsync: jest.fn(),
  openAuthSessionAsync: jest.fn(),
  WebBrowserPresentationStyle: { PAGE_SHEET: 'pageSheet' },
}));

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}));

jest.mock('../api/postStripeConnectOnboard', () => ({
  postStripeConnectOnboard: jest.fn(),
}));

jest.mock('../api/postStripeConnectSync', () => ({
  postStripeConnectSync: jest.fn(),
}));

function loadedRead(overrides = {}) {
  return {
    isPendingBusiness: false,
    businessError: null,
    business: { id: 'biz-1' },
    paymentLoadError: null,
    isPendingPayments: false,
    gateServicelinkCheckout: false,
    hasPaymentSettingsRow: true,
    paymentAccount: { id: 'pa1', stripe_account_id: 'acct_test123' },
    paymentSettings: { currency: 'usd' },
    formHydration: {
      paymentsEnabled: true,
      selectedMethodId: CUSTOMER_PAYMENT_METHOD.CUSTOMER_CHOOSES,
      requireDeposits: true,
      depositAmount: '50',
      depositMode: DEPOSIT_AMOUNT_MODE.FIXED,
      collectTax: false,
      taxRate: '8.25',
    },
    paymentsQuerySuccess: true,
    refetchPayments: jest.fn(),
    stripeConnectReady: true,
    ...overrides,
  };
}

function openSettingsTab() {
  fireEvent.press(screen.getByLabelText('Settings'));
}

describe('PaymentsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAuth.mockReturnValue({
      user: { id: 'user-1', email: 'jesuss387@gmail.com' },
      session: { access_token: 'test-token' },
    });
    mockUseSubscription.mockReturnValue({
      hasProAccess: true,
      isOwnerProfileLoaded: true,
      isLoading: false,
      loadError: null,
      refetchSubscription: jest.fn(),
    });
    mockUsePaymentDashboardRead.mockReturnValue(loadedRead());
    mockSavePaymentSettings.mockResolvedValue({ business_id: 'biz-1' });
    mockUseSavePaymentSettings.mockReturnValue({
      savePaymentSettings: mockSavePaymentSettings,
      isSaving: false,
      saveError: '',
      resetSaveError: jest.fn(),
    });
    mockUseRoute.mockReturnValue({ params: {} });
  });

  it('shows loading when business query is pending', () => {
    mockUsePaymentDashboardRead.mockReturnValue(
      loadedRead({
        isPendingBusiness: true,
        business: null,
        isPendingPayments: true,
        paymentsQuerySuccess: false,
      }),
    );
    renderWithProviders(<PaymentsScreen />);
    expect(screen.getByLabelText('Loading')).toBeTruthy();
  });

  it('shows business error', () => {
    mockUsePaymentDashboardRead.mockReturnValue(
      loadedRead({
        businessError: 'Could not load business profile',
        business: null,
        isPendingPayments: false,
        paymentsQuerySuccess: false,
      }),
    );
    renderWithProviders(<PaymentsScreen />);
    expect(screen.getByText('Could not load business profile')).toBeTruthy();
  });

  it('prompts to add business when none', () => {
    mockUsePaymentDashboardRead.mockReturnValue(
      loadedRead({
        business: null,
        isPendingPayments: false,
        paymentsQuerySuccess: false,
      }),
    );
    renderWithProviders(<PaymentsScreen />);
    expect(screen.getByText(/Add a business profile/)).toBeTruthy();
  });

  it('renders checkout section and disables save until dirty', async () => {
    renderWithProviders(<PaymentsScreen />);
    openSettingsTab();
    await waitFor(() => {
      expect(screen.getByText('How customers pay')).toBeTruthy();
    });
    const saveBtn = screen.getByRole('button', { name: 'Save changes' });
    expect(saveBtn.props.accessibilityState?.disabled).toBe(true);
  });

  it('mutes checkout stack when accept payments is off', async () => {
    renderWithProviders(<PaymentsScreen />);
    openSettingsTab();
    await waitFor(() => expect(screen.getByText('How customers pay')).toBeTruthy());

    const switches = screen.UNSAFE_getAllByType(require('react-native').Switch);
    fireEvent(switches[0], 'valueChange', false);

    const stack = screen.getByTestId('payments-checkout-deposits-stack');
    expect(stack.props.pointerEvents).toBe('none');
    const flatStyle = StyleSheet.flatten(stack.props.style);
    expect(flatStyle.opacity).toBeCloseTo(0.4);
  });

  it('calls save with current form state', async () => {
    renderWithProviders(<PaymentsScreen />);
    openSettingsTab();
    await waitFor(() => expect(screen.getByText('How customers pay')).toBeTruthy());

    fireEvent.press(screen.getByRole('radio', { name: 'In the app only' }));

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Save changes' }).props.accessibilityState?.disabled,
      ).toBe(false);
    });

    fireEvent.press(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => expect(mockSavePaymentSettings).toHaveBeenCalledTimes(1));
    expect(mockSavePaymentSettings).toHaveBeenCalledWith(
      expect.objectContaining({
        currency: 'usd',
        paymentsEnabled: true,
        selectedMethodId: CUSTOMER_PAYMENT_METHOD.IN_APP_ONLY,
        requireDeposits: true,
        depositAmount: '50',
        depositMode: DEPOSIT_AMOUNT_MODE.FIXED,
        collectTax: false,
        taxRate: '8.25',
      }),
    );
  });

  it('shows the taxes card for any account', async () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'user-2', email: 'owner@shop.com' },
      session: { access_token: 'test-token' },
    });
    renderWithProviders(<PaymentsScreen />);
    openSettingsTab();
    await waitFor(() => expect(screen.getByText('Taxes')).toBeTruthy());
    expect(screen.getByLabelText('Collect sales tax')).toBeTruthy();
  });

  it('saves a sales tax rate and can turn collection off without clearing it', async () => {
    renderWithProviders(<PaymentsScreen />);
    openSettingsTab();
    await waitFor(() => expect(screen.getByText('Taxes')).toBeTruthy());
    expect(screen.queryByLabelText('Tax rate')).toBeNull();

    fireEvent(screen.getByLabelText('Collect sales tax'), 'valueChange', true);
    expect(screen.getByLabelText('Tax rate').props.value).toBe('8.25');

    fireEvent.changeText(screen.getByLabelText('Tax rate'), '2.25');
    fireEvent.press(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => expect(mockSavePaymentSettings).toHaveBeenCalledTimes(1));
    expect(mockSavePaymentSettings).toHaveBeenCalledWith(
      expect.objectContaining({
        collectTax: true,
        taxRate: '2.25',
      }),
    );

    mockSavePaymentSettings.mockClear();
    fireEvent(screen.getByLabelText('Collect sales tax'), 'valueChange', false);
    expect(screen.queryByLabelText('Tax rate')).toBeNull();
    fireEvent.press(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => expect(mockSavePaymentSettings).toHaveBeenCalledTimes(1));
    expect(mockSavePaymentSettings).toHaveBeenCalledWith(
      expect.objectContaining({
        collectTax: false,
        taxRate: '2.25',
      }),
    );
  });

  it('keeps the saved rate when tax is switched off before saving a new one', async () => {
    renderWithProviders(<PaymentsScreen />);
    openSettingsTab();
    await waitFor(() => expect(screen.getByText('Taxes')).toBeTruthy());

    fireEvent(screen.getByLabelText('Collect sales tax'), 'valueChange', true);
    fireEvent.changeText(screen.getByLabelText('Tax rate'), '2.25');
    fireEvent(screen.getByLabelText('Collect sales tax'), 'valueChange', false);

    expect(
      screen.getByRole('button', { name: 'Save changes' }).props.accessibilityState?.disabled,
    ).toBe(true);

    fireEvent(screen.getByLabelText('Collect sales tax'), 'valueChange', true);
    expect(screen.getByLabelText('Tax rate').props.value).toBe('8.25');
  });

  it('keeps save disabled while tax is on without a rate', async () => {
    mockUsePaymentDashboardRead.mockReturnValue(
      loadedRead({
        formHydration: {
          paymentsEnabled: true,
          selectedMethodId: CUSTOMER_PAYMENT_METHOD.CUSTOMER_CHOOSES,
          requireDeposits: true,
          depositAmount: '50',
          depositMode: DEPOSIT_AMOUNT_MODE.FIXED,
          collectTax: false,
          taxRate: '',
        },
      }),
    );
    renderWithProviders(<PaymentsScreen />);
    openSettingsTab();
    await waitFor(() => expect(screen.getByText('Taxes')).toBeTruthy());

    fireEvent(screen.getByLabelText('Collect sales tax'), 'valueChange', true);
    fireEvent.changeText(screen.getByLabelText('Tax rate'), '0');

    expect(
      screen.getByRole('button', { name: 'Save changes' }).props.accessibilityState?.disabled,
    ).toBe(true);
  });

  it('shows gate copy when Stripe is ready but settings row missing', async () => {
    mockUsePaymentDashboardRead.mockReturnValue(
      loadedRead({
        hasPaymentSettingsRow: false,
        gateServicelinkCheckout: true,
        paymentSettings: null,
        formHydration: {
          paymentsEnabled: false,
          selectedMethodId: CUSTOMER_PAYMENT_METHOD.CUSTOMER_CHOOSES,
          requireDeposits: false,
          depositAmount: '0',
          depositMode: DEPOSIT_AMOUNT_MODE.PERCENTAGE,
        },
      }),
    );
    renderWithProviders(<PaymentsScreen />);
    openSettingsTab();
    await waitFor(() => {
      expect(screen.getByText('Turn on ServiceLink payments')).toBeTruthy();
    });
    expect(screen.getByText('You are connected to Stripe.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'How it works' })).toBeTruthy();
    expect(screen.queryByText('Accept payments on ServiceLink')).toBeNull();
    expect(screen.queryByText('Open Stripe Dashboard')).toBeNull();
    expect(screen.getByRole('button', { name: 'Turn on payments' })).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Save changes' }).props.accessibilityState?.disabled,
    ).toBe(true);
  });

  it('shows web sign-in upsell on Settings when user does not have expanded payments access', async () => {
    mockUseSubscription.mockReturnValue({
      hasProAccess: false,
      isOwnerProfileLoaded: true,
      isLoading: false,
      loadError: null,
      refetchSubscription: jest.fn(),
    });
    mockUsePaymentDashboardRead.mockReturnValue(loadedRead());
    renderWithProviders(<PaymentsScreen />);
    expect(screen.getByLabelText('Revenue')).toBeTruthy();
    expect(screen.getAllByText('$0').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Finish a job and it shows up here.')).toBeTruthy();
    openSettingsTab();
    await waitFor(() => {
      expect(screen.getByTestId('payments-non-pro-upsell')).toBeTruthy();
    });
    expect(screen.getByText('Accept payments online')).toBeTruthy();
    expect(screen.getByText(/Sign in with the same email/i)).toBeTruthy();
    expect(screen.getByText(/Get paid to your bank/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Subscribe on web' })).toBeTruthy();
    expect(screen.queryByText('Upgrade to Pro')).toBeNull();
    expect(screen.queryByText('Set up payments')).toBeNull();
  });

  it('shows live transactions on the Transactions tab', () => {
    renderWithProviders(<PaymentsScreen />);
    expect(screen.getByLabelText('Transactions')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Transactions'));
    expect(screen.getByTestId('payments-transactions')).toBeTruthy();
    expect(screen.getByText('Lights')).toBeTruthy();
    expect(screen.getByText('Tap to pay')).toBeTruthy();
    expect(screen.queryByText('Jordan Lee')).toBeNull();
    expect(screen.getByText('+$38.54')).toBeTruthy();
  });

  it('opens the Transactions tab from an initialTab param', () => {
    mockUseRoute.mockReturnValue({ params: { initialTab: PAYMENTS_SCREEN_TAB.TRANSACTIONS } });
    renderWithProviders(<PaymentsScreen />);
    expect(screen.getByTestId('payments-transactions')).toBeTruthy();
    expect(screen.getByText('Lights')).toBeTruthy();
  });

  it('asks free owners to upgrade on Transactions', () => {
    mockUseSubscription.mockReturnValue({
      hasProAccess: false,
      isOwnerProfileLoaded: true,
      isLoading: false,
      loadError: null,
      refetchSubscription: jest.fn(),
    });
    renderWithProviders(<PaymentsScreen />);
    fireEvent.press(screen.getByLabelText('Transactions'));
    expect(screen.getByTestId('payments-non-pro-upsell')).toBeTruthy();
    expect(screen.queryByTestId('payments-transactions')).toBeNull();
  });

  it('keeps Revenue visible for Pro without Stripe Connect', async () => {
    mockUsePaymentDashboardRead.mockReturnValue(
      loadedRead({
        stripeConnectReady: false,
        paymentAccount: null,
        hasPaymentSettingsRow: false,
        paymentSettings: null,
      }),
    );
    renderWithProviders(<PaymentsScreen />);
    expect(screen.getByLabelText('Revenue')).toBeTruthy();
    expect(screen.getAllByText('$0').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Jobs paid')).toBeTruthy();
  });

  it('shows Stripe Connect setup on Settings when Pro but Connect is not ready', async () => {
    mockUsePaymentDashboardRead.mockReturnValue(
      loadedRead({
        stripeConnectReady: false,
        gateServicelinkCheckout: false,
        paymentAccount: null,
        hasPaymentSettingsRow: false,
        paymentSettings: null,
      }),
    );
    renderWithProviders(<PaymentsScreen />);
    openSettingsTab();
    await waitFor(() => {
      expect(screen.getByText('Set up payments')).toBeTruthy();
    });
    expect(screen.getByRole('button', { name: 'Connect with Stripe' })).toBeTruthy();
    expect(screen.getByText('Collect deposits')).toBeTruthy();
  });

  it('does not sync or refetch when the Stripe auth session is cancelled', async () => {
    const refetchPayments = jest.fn();
    const refetchSubscription = jest.fn();
    mockUseSubscription.mockReturnValue({
      hasProAccess: true,
      isOwnerProfileLoaded: true,
      isLoading: false,
      loadError: null,
      refetchSubscription,
    });
    mockUsePaymentDashboardRead.mockReturnValue(
      loadedRead({
        stripeConnectReady: false,
        gateServicelinkCheckout: false,
        paymentAccount: null,
        hasPaymentSettingsRow: false,
        paymentSettings: null,
        refetchPayments,
      }),
    );
    postStripeConnectOnboard.mockResolvedValue({
      url: 'https://connect.stripe.com/setup/e/acct_test',
    });
    WebBrowser.openAuthSessionAsync.mockResolvedValue({ type: 'cancel' });

    renderWithProviders(<PaymentsScreen />);
    openSettingsTab();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Connect with Stripe' })).toBeTruthy(),
    );
    fireEvent.press(screen.getByRole('button', { name: 'Connect with Stripe' }));

    await waitFor(() => expect(WebBrowser.openAuthSessionAsync).toHaveBeenCalled());
    await waitFor(() => expect(postStripeConnectOnboard).toHaveBeenCalled());
    expect(postStripeConnectSync).not.toHaveBeenCalled();
    expect(refetchPayments).not.toHaveBeenCalled();
    expect(refetchSubscription).not.toHaveBeenCalled();
  });

  it('shows Tap to Pay card when payments are configured', async () => {
    renderWithProviders(<PaymentsScreen />);
    openSettingsTab();
    await waitFor(() => {
      expect(screen.getByTestId('payments-tap-to-pay-card')).toBeTruthy();
    });
    expect(screen.getByRole('button', { name: 'How it works' })).toBeTruthy();
  });

  it('disables save while gate is on (Stripe ready but no payment_settings row)', async () => {
    mockUsePaymentDashboardRead.mockReturnValue(
      loadedRead({
        stripeConnectReady: true,
        hasPaymentSettingsRow: false,
        gateServicelinkCheckout: true,
        paymentSettings: null,
        formHydration: {
          paymentsEnabled: false,
          selectedMethodId: CUSTOMER_PAYMENT_METHOD.CUSTOMER_CHOOSES,
          requireDeposits: false,
          depositAmount: '0',
          depositMode: DEPOSIT_AMOUNT_MODE.PERCENTAGE,
        },
      }),
    );
    renderWithProviders(<PaymentsScreen />);
    openSettingsTab();
    await waitFor(() => expect(screen.getByText('Turn on ServiceLink payments')).toBeTruthy());
    expect(
      screen.getByRole('button', { name: 'Save changes' }).props.accessibilityState?.disabled,
    ).toBe(true);
  });
});
