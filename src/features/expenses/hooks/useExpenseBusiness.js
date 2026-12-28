import { useQuery } from '@tanstack/react-query';
import { i18n } from '../../../i18n';
import { useAuth } from '../../auth';
import { shopProfileQueryOptions } from '../../shop/shopProfileQueryOptions';

export function useExpenseBusiness() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const businessQ = useQuery(shopProfileQueryOptions(userId));
  const businessId = businessQ.data?.id ?? null;

  return {
    userId,
    businessId,
    isPendingBusiness: Boolean(userId) && businessQ.isPending,
    businessError: businessQ.isError
      ? (businessQ.error?.message ??
          i18n.t('expenses.couldNotLoadBusiness', { defaultValue: 'Could not load business' }))
      : null,
  };
}
