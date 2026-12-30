import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useAuth } from '../../auth';
import { fetchBusinessServiceLocation } from '../../bookings/create-appointment/api/fetchBusinessServiceLocation';
import { addressFormFromBusinessShopLocation } from '../../bookings/create-appointment/utils/createAppointmentServiceLocation';
import { buildCustomerDetailsFromApi } from '../customer-details/utils/buildCustomerDetailsFromApi';
import { fetchBookingsForCustomerMetrics, fetchCustomerForBusiness } from '../api/customers';
import { customerDetailsQueryKey } from '../queryKeys';
import { fetchBusinessProfileForUser } from '../../home/api/homeDashboard';
import { homeBusinessProfileQueryKey } from '../../home/queryKeys';
import { i18n } from '../../../i18n';

function sanitizeCustomerId(customerId) {
  if (customerId == null) {
    return null;
  }
  const id = String(customerId).trim();
  return id.length > 0 ? id : null;
}

/**
 * Loads one customer row + their booking metrics for the detail screen.
 * @param {string | undefined} customerId from navigation params
 */
export function useCustomerDetails(customerId) {
  const { user, isReady } = useAuth();
  const userId = user?.id;
  const sanitizedId = sanitizeCustomerId(customerId);
  const invalidId = Boolean(userId) && !sanitizedId;

  const businessQ = useQuery({
    queryKey: homeBusinessProfileQueryKey(userId),
    queryFn: async () => {
      const { data, error } = await fetchBusinessProfileForUser(userId);
      if (error) {
        throw new Error(error.message ?? i18n.t('common.couldNotLoadBusiness'));
      }
      if (!data?.id) {
        throw new Error(i18n.t('errors.profileNotSetUp'));
      }
      return data;
    },
    enabled: Boolean(userId),
    staleTime: 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  const businessId = businessQ.data?.id ?? null;
  const hasBusinessRow = Boolean(businessId);

  const detailQ = useQuery({
    queryKey: customerDetailsQueryKey(businessId, sanitizedId),
    queryFn: async () => {
      const [
        { data: customer, error: customerError },
        { data: bookings, error: bookingsError },
        { data: serviceLocation, error: locationError },
      ] = await Promise.all([
        fetchCustomerForBusiness(businessId, sanitizedId),
        fetchBookingsForCustomerMetrics(businessId, sanitizedId),
        fetchBusinessServiceLocation(businessId),
      ]);
      // Shop location is only used to filter rebook address seeds — don't fail the screen if it 404s.
      const err = customerError ?? bookingsError;
      if (err) {
        throw new Error(err.message ?? i18n.t('common.couldNotLoadCustomer'));
      }
      if (!customer) {
        return { model: null, notFound: true };
      }
      const shopAddress =
        !locationError && serviceLocation
          ? addressFormFromBusinessShopLocation(serviceLocation)
          : null;
      const model = buildCustomerDetailsFromApi(customer, bookings ?? [], Date.now(), {
        shopAddress,
      });
      return { model, notFound: false };
    },
    enabled: Boolean(sanitizedId) && Boolean(userId) && hasBusinessRow,
    staleTime: 45 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  const businessError = businessQ.isError
    ? (businessQ.error?.message ?? i18n.t('common.couldNotLoadBusiness'))
    : null;
  const detailError = detailQ.isError
    ? (detailQ.error?.message ?? i18n.t('common.couldNotLoadCustomer'))
    : null;

  const isPendingBusiness = Boolean(userId) && businessQ.isPending;
  const isPendingDetail =
    Boolean(sanitizedId) && Boolean(userId) && hasBusinessRow && detailQ.isPending;
  const isLoading = !isReady || isPendingBusiness || isPendingDetail;

  const payload = detailQ.data;
  const notFound = Boolean(payload?.notFound);
  const model = payload?.model ?? null;

  const refetch = useCallback(async () => {
    await Promise.all([businessQ.refetch(), detailQ.refetch()]);
  }, [businessQ, detailQ]);

  const isFetching = businessQ.isFetching || detailQ.isFetching;

  return {
    businessId,
    businessError,
    customerId: sanitizedId,
    detailError,
    invalidId,
    isLoading,
    isFetching,
    model,
    notFound,
    refetch,
  };
}
