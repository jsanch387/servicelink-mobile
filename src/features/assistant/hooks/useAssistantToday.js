import { useFocusEffect } from '@react-navigation/native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { getSession } from '../../auth';
import { fetchAssistantToday } from '../api/fetchAssistantToday';
import { getAssistantCopy } from '../constants/assistantCopy';
import { ASSISTANT_TODAY_QUERY_KEY } from '../queryKeys';
import { presentAssistantToday } from '../utils/presentAssistantToday';

export function useAssistantToday() {
  useTranslation();
  const queryClient = useQueryClient();

  useFocusEffect(
    useCallback(() => {
      void queryClient.refetchQueries({
        queryKey: ASSISTANT_TODAY_QUERY_KEY,
        type: 'active',
        stale: true,
      });
    }, [queryClient]),
  );

  const query = useQuery({
    queryKey: ASSISTANT_TODAY_QUERY_KEY,
    queryFn: async () => {
      const { data } = await getSession();
      const result = await fetchAssistantToday(data?.session?.access_token);
      if (!result.ok) {
        throw new Error(result.userMessage);
      }
      return { today: result.today, usage: result.usage };
    },
    staleTime: 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  const presented = presentAssistantToday(query.data?.today);

  return {
    intro: query.data ? presented.intro : '',
    actions: query.data ? presented.actions : [],
    reviews: query.data?.today?.reviews ?? [],
    checkIns: query.data?.today?.checkIns ?? [],
    usage: query.data?.usage ?? null,
    isPending: query.isPending,
    isRefreshing: query.isRefetching && !query.isPending,
    errorMessage: query.isError
      ? (query.error?.message ?? getAssistantCopy().loadError)
      : null,
    refetch: query.refetch,
  };
}
