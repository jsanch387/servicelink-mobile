import { useCallback, useEffect, useState } from 'react';
import { getSession } from '../../auth';
import { fetchAssistantWelcomeSeen } from '../api/fetchAssistantWelcomeSeen';
import { markAssistantWelcomeSeen } from '../api/markAssistantWelcomeSeen';

/** First land on Assistant. Closing is optimistic; a failed save can show it again next launch. */
export function useAssistantWelcome() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const { data } = await getSession();
      const result = await fetchAssistantWelcomeSeen(data?.session?.user?.id);
      if (!cancelled && result.showWelcome) setVisible(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const dismiss = useCallback(() => {
    setVisible(false);
    void (async () => {
      const { data } = await getSession();
      await markAssistantWelcomeSeen(data?.session?.user?.id);
    })();
  }, []);

  return { visible, dismiss };
}
