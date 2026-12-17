import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useAuth } from '../../auth';
import { useBookingListScope } from '../hooks/useBookingListScope';
import { registerPhoneCalendarRefresh } from './phoneCalendarSyncScheduler';
import { refreshPhoneCalendar } from './syncJobsToPhoneCalendar';
import { useShopAccess } from '../../shop';

/** Keeps a connected phone calendar aligned with upcoming jobs. */
export function PhoneCalendarSyncBootstrap() {
  const { user } = useAuth();
  const { shop } = useShopAccess();
  const scope = useBookingListScope(false);
  const userId = user?.id;
  const businessId = shop?.id;

  useEffect(() => {
    if (!userId || !businessId || !scope.scopeReady) {
      return undefined;
    }

    let cancelled = false;
    const run = () => {
      if (cancelled) {
        return;
      }
      void refreshPhoneCalendar({
        userId,
        businessId,
        assignedUserId: scope.assignedUserId,
        includeUnassigned: scope.includeUnassigned,
      });
    };

    run();
    const unregister = registerPhoneCalendarRefresh(run);
    const appState = AppState.addEventListener('change', (next) => {
      if (next === 'active') {
        run();
      }
    });

    return () => {
      cancelled = true;
      unregister();
      appState.remove();
    };
  }, [businessId, scope.assignedUserId, scope.includeUnassigned, scope.scopeReady, userId]);

  return null;
}
