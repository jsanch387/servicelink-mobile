import { useMutation, useQueryClient } from '@tanstack/react-query';
import { i18n } from '../../../i18n';
import { posthog } from '../../../lib/posthog';
import { insertCustomerForBusiness } from '../api/customers';
import { CUSTOMERS_QUERY_ROOT } from '../queryKeys';

/**
 * @param {string | null | undefined} businessId
 */
export function useCreateCustomer(businessId) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ fullName, phone, email, notes }) => {
      if (!businessId) {
        throw new Error(i18n.t('customers.couldNotAdd'));
      }
      const { data, error } = await insertCustomerForBusiness(businessId, {
        fullName,
        phone,
        email,
        notes,
      });
      if (error) throw error;
      if (!data) throw new Error(i18n.t('customers.couldNotAdd'));
      return data;
    },
    onSuccess: async () => {
      posthog?.capture('customer_created');
      await queryClient.invalidateQueries({ queryKey: CUSTOMERS_QUERY_ROOT });
    },
  });

  return mutation;
}
