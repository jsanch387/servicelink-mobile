import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../auth';
import { usePaymentDashboardRead } from '../../payments/hooks/usePaymentDashboardRead';
import { useShopAccess } from '../../shop/hooks/useShopAccess';
import { fetchTapToPayReadiness } from '../api/fetchTapToPayReadiness';
import { i18n } from '../../../i18n';

export function tapToPayReadinessQueryKey(userId) {
  return ['tap-to-pay', 'readiness', userId ?? 'none'];
}

/**
 * Stripe Connect readiness for Tap to Pay.
 * Owners keep the Payments-tab read. Teammates call
 * GET /api/availability/tap-to-pay/readiness, because payment_accounts is owner-only.
 */
export function useTapToPayConnectReadiness() {
  const dashboard = usePaymentDashboardRead();
  const { session, user } = useAuth();
  const { isMember, membershipReady, isShopLoading } = useShopAccess();
  const accessToken = session?.access_token ?? null;
  const memberReadinessEnabled = Boolean(isMember && membershipReady && accessToken);

  const memberQuery = useQuery({
    queryKey: tapToPayReadinessQueryKey(user?.id),
    enabled: memberReadinessEnabled,
    staleTime: 60 * 1000,
    queryFn: async () => {
      const result = await fetchTapToPayReadiness(accessToken);
      if (!result.ok) {
        throw result.error;
      }
      return result;
    },
  });

  if (isMember) {
    const data = memberQuery.data;
    return {
      isConnectReady: data?.ready === true,
      isLoading: !membershipReady || isShopLoading || memberQuery.isLoading,
      loadError: memberQuery.isError
        ? (memberQuery.error?.message ?? i18n.t('errors.couldNotLoadPaymentAccount'))
        : null,
      businessId: dashboard.business?.id ?? null,
      merchantDisplayName: data?.merchantDisplayName ?? null,
      terminalLocationId: data?.terminalLocationId ?? null,
      stripeAccountId: data?.stripeAccountId ?? null,
      refetch: () => {
        void memberQuery.refetch();
      },
    };
  }

  return {
    isConnectReady: dashboard.stripeConnectReady,
    isLoading: dashboard.isPendingPayments || dashboard.isPendingBusiness,
    loadError: dashboard.paymentLoadError ?? dashboard.businessError,
    businessId: dashboard.business?.id ?? null,
    merchantDisplayName: dashboard.business?.business_name ?? null,
    terminalLocationId: dashboard.paymentAccount?.stripe_terminal_location_id ?? null,
    stripeAccountId: dashboard.paymentAccount?.stripe_account_id ?? null,
    refetch: dashboard.refetchPayments,
  };
}
