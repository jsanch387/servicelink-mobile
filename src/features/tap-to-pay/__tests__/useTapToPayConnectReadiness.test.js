import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import { useTapToPayConnectReadiness } from '../hooks/useTapToPayConnectReadiness';
import { fetchTapToPayReadiness } from '../api/fetchTapToPayReadiness';

jest.mock('../../auth', () => ({
  useAuth: jest.fn(),
}));

jest.mock('../../shop/hooks/useShopAccess', () => ({
  useShopAccess: jest.fn(),
}));

jest.mock('../../payments/hooks/usePaymentDashboardRead', () => ({
  usePaymentDashboardRead: jest.fn(),
}));

jest.mock('../api/fetchTapToPayReadiness', () => ({
  fetchTapToPayReadiness: jest.fn(),
}));

const { useAuth } = require('../../auth');
const { useShopAccess } = require('../../shop/hooks/useShopAccess');
const { usePaymentDashboardRead } = require('../../payments/hooks/usePaymentDashboardRead');

const ownerDashboard = {
  stripeConnectReady: true,
  isPendingPayments: false,
  isPendingBusiness: false,
  paymentLoadError: null,
  businessError: null,
  business: { id: 'biz-1', business_name: 'Owner Shop' },
  paymentAccount: {
    stripe_account_id: 'acct_owner',
    stripe_terminal_location_id: 'tml_owner',
  },
  refetchPayments: jest.fn(),
};

function wrapper({ children }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useTapToPayConnectReadiness', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuth.mockReturnValue({
      user: { id: 'user-1' },
      session: { access_token: 'token' },
    });
    usePaymentDashboardRead.mockReturnValue(ownerDashboard);
  });

  it('keeps the owner on the payments dashboard read', () => {
    useShopAccess.mockReturnValue({
      isMember: false,
      membershipReady: true,
      isShopLoading: false,
    });

    const { result } = renderHook(() => useTapToPayConnectReadiness(), { wrapper });

    expect(result.current.isConnectReady).toBe(true);
    expect(result.current.stripeAccountId).toBe('acct_owner');
    expect(result.current.terminalLocationId).toBe('tml_owner');
    expect(result.current.merchantDisplayName).toBe('Owner Shop');
    expect(fetchTapToPayReadiness).not.toHaveBeenCalled();
  });

  it('lets an active teammate collect when the shop account is ready', async () => {
    useShopAccess.mockReturnValue({
      isMember: true,
      membershipReady: true,
      isShopLoading: false,
    });
    fetchTapToPayReadiness.mockResolvedValue({
      ok: true,
      ready: true,
      stripeAccountId: 'acct_shop',
      terminalLocationId: 'tml_shop',
      merchantDisplayName: 'Acme Detail',
    });

    const { result } = renderHook(() => useTapToPayConnectReadiness(), { wrapper });

    await waitFor(() => {
      expect(result.current.isConnectReady).toBe(true);
    });

    expect(fetchTapToPayReadiness).toHaveBeenCalledWith('token');
    expect(result.current.stripeAccountId).toBe('acct_shop');
    expect(result.current.terminalLocationId).toBe('tml_shop');
    expect(result.current.merchantDisplayName).toBe('Acme Detail');
    expect(result.current.stripeAccountId).not.toBe('acct_owner');
  });

  it('does not treat a teammate as ready before the shop can take charges', async () => {
    useShopAccess.mockReturnValue({
      isMember: true,
      membershipReady: true,
      isShopLoading: false,
    });
    fetchTapToPayReadiness.mockResolvedValue({
      ok: true,
      ready: false,
      stripeAccountId: null,
      terminalLocationId: null,
      merchantDisplayName: 'Acme Detail',
    });

    const { result } = renderHook(() => useTapToPayConnectReadiness(), { wrapper });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isConnectReady).toBe(false);
  });
});
