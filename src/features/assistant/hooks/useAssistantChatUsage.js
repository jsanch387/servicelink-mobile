import { useFocusEffect } from '@react-navigation/native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { getSession } from '../../auth';
import { fetchAssistantUsage } from '../api/fetchAssistantUsage';
import { ASSISTANT_USAGE_QUERY_KEY } from '../queryKeys';
import { spendChatQuestionUsage } from '../utils/spendChatQuestionUsage';

/** Ask question meter from `GET /api/assistant/usage` `chat`. */
export function useAssistantChatUsage() {
  const queryClient = useQueryClient();

  useFocusEffect(
    useCallback(() => {
      void queryClient.refetchQueries({
        queryKey: ASSISTANT_USAGE_QUERY_KEY,
        type: 'active',
        stale: true,
      });
    }, [queryClient]),
  );

  const query = useQuery({
    queryKey: ASSISTANT_USAGE_QUERY_KEY,
    queryFn: async () => {
      const { data } = await getSession();
      const result = await fetchAssistantUsage(data?.session?.access_token);
      if (!result.ok) {
        throw new Error(result.userMessage);
      }
      return result.chat;
    },
    staleTime: 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  const spendQuestion = useCallback(() => {
    void queryClient.cancelQueries({ queryKey: ASSISTANT_USAGE_QUERY_KEY });
    queryClient.setQueryData(ASSISTANT_USAGE_QUERY_KEY, (current) => {
      if (!current || typeof current !== 'object') return current;
      return spendChatQuestionUsage(current);
    });
  }, [queryClient]);

  return {
    chat: query.data ?? null,
    refetch: query.refetch,
    spendQuestion,
  };
}
