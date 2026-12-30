import { useEffect, useRef, useState } from 'react';
import { i18n } from '../../../i18n';
import { isWorkHandoffDone, JOB_STATUS } from '../../bookings/constants/jobStatus';
import { NEXT_UP_LIFECYCLE_DESIGN_BOOKING_ID } from '../constants/nextUpLifecycleDesignMock';
import {
  formatJobElapsedClock,
  formatJobElapsedSpoken,
  jobElapsedSeconds,
} from '../job-timer/formatJobElapsed';
import {
  isJobTimerNativeLinked,
  startJobTimerNative,
  stopJobTimerNative,
} from '../job-timer/jobTimerNative';
import { resolveJobTimerTransition } from '../job-timer/resolveJobTimerTransition';
import {
  buildRunningJobTimerSession,
  clearJobTimerSession,
  parseJobStartedAtMs,
  readJobTimerSession,
  writeJobTimerSession,
} from '../job-timer/jobTimerStorage';
import { buildNextUpHeadlines, formatNextUpServiceLine } from '../utils/nextUpCardDisplay';

/**
 * @typedef {object} JobTimerSession
 * @property {string} bookingId
 * @property {string} customerName
 * @property {string} serviceName
 * @property {number} startedAtMs
 * @property {number | null} endedAtMs
 */

/**
 * Runs the home job clock from slide-to-start until the job is done.
 * Real visits are persisted. The design preview is memory-only so it cannot
 * overwrite a visit that is actually in progress.
 *
 * @param {{ booking: Record<string, unknown> | null | undefined, designActive: boolean }} input
 */
export function useHomeJobTimer({ booking, designActive }) {
  const [session, setSession] = useState(/** @type {JobTimerSession | null} */ (null));
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [nativeLinked] = useState(() => isJobTimerNativeLinked());
  const sessionRef = useRef(/** @type {JobTimerSession | null} */ (null));
  const previousRef = useRef(
    /** @type {{ bookingId: string, jobStatus: string | null, handoffDone: boolean } | null} */ (
      null
    ),
  );
  const hydratedRef = useRef(false);
  const runRef = useRef(0);

  const bookingId = booking?.id ? String(booking.id) : '';
  const jobStatus = booking?.job_status ? String(booking.job_status) : null;
  const handoffDone = isWorkHandoffDone(
    /** @type {string | null | undefined} */ (booking?.work_handoff_status),
  );
  const headlines = booking ? buildNextUpHeadlines(booking) : null;
  const customerName = headlines?.customerName ?? i18n.t('common.customer');
  const serviceName = headlines
    ? formatNextUpServiceLine(
        headlines.servicePrimary,
        headlines.serviceDetail,
        headlines.serviceExtraCount,
      )
    : i18n.t('common.service');
  const namesRef = useRef({ customerName, serviceName });
  namesRef.current = { customerName, serviceName };
  const serverStartedAtMs = parseJobStartedAtMs(booking?.job_started_at);

  useEffect(() => {
    const runId = runRef.current + 1;
    runRef.current = runId;
    let active = true;

    const stillCurrent = () => active && runRef.current === runId;

    const publish = (next) => {
      sessionRef.current = next;
      if (stillCurrent()) {
        setSession(next);
      }
    };

    const isDesignSession = (value) => value?.bookingId === NEXT_UP_LIFECYCLE_DESIGN_BOOKING_ID;

    (async () => {
      if (!hydratedRef.current) {
        const stored = await readJobTimerSession();
        if (!stillCurrent()) {
          return;
        }
        hydratedRef.current = true;
        if (stored && !isDesignSession(stored)) {
          publish(stored);
        }
      }

      const action = resolveJobTimerTransition({
        previous: previousRef.current,
        bookingId,
        jobStatus,
        handoffDone,
        sessionBookingId: sessionRef.current?.bookingId ?? null,
        designActive,
        designBookingId: NEXT_UP_LIFECYCLE_DESIGN_BOOKING_ID,
      });

      previousRef.current = {
        bookingId,
        jobStatus,
        handoffDone,
      };

      if (action === 'start') {
        const next = {
          bookingId,
          customerName: namesRef.current.customerName,
          serviceName: namesRef.current.serviceName,
          startedAtMs: Date.now(),
          endedAtMs: null,
        };
        publish(next);
        if (!isDesignSession(next)) {
          await writeJobTimerSession(next);
        }
        if (!stillCurrent()) {
          return;
        }
        await startJobTimerNative(next);
        return;
      }

      const running = Boolean(bookingId) && jobStatus === JOB_STATUS.IN_PROGRESS && !handoffDone;
      const openSession =
        sessionRef.current &&
        sessionRef.current.bookingId === bookingId &&
        sessionRef.current.endedAtMs == null
          ? sessionRef.current
          : null;
      const shouldAttach = action === 'resume' || (action === 'none' && running && !openSession);

      if (shouldAttach) {
        const next =
          openSession ??
          buildRunningJobTimerSession({
            bookingId,
            stored: sessionRef.current,
            serverStartedAtMs,
            customerName: namesRef.current.customerName,
            serviceName: namesRef.current.serviceName,
          });
        if (!next || next.bookingId !== bookingId || next.endedAtMs != null) {
          return;
        }
        if (!openSession) {
          publish(next);
          if (!isDesignSession(next)) {
            await writeJobTimerSession(next);
          }
        }
        if (!stillCurrent()) {
          return;
        }
        await startJobTimerNative(next);
        return;
      }

      if (action === 'stop') {
        const current = sessionRef.current;
        if (!current || current.bookingId !== bookingId) {
          await stopJobTimerNative();
          return;
        }
        const next = { ...current, endedAtMs: Date.now() };
        publish(next);
        if (!isDesignSession(next)) {
          await writeJobTimerSession(next);
        }
        await stopJobTimerNative();
        return;
      }

      if (action === 'clear') {
        const clearingDesign = isDesignSession(sessionRef.current);
        await stopJobTimerNative();
        if (!clearingDesign) {
          await clearJobTimerSession();
          publish(null);
          return;
        }
        const stored = await readJobTimerSession();
        if (!stillCurrent()) {
          return;
        }
        if (stored && !isDesignSession(stored)) {
          publish(stored);
          if (stored.endedAtMs == null) {
            await startJobTimerNative(stored);
          }
          return;
        }
        publish(null);
      }
    })();

    return () => {
      active = false;
    };
  }, [bookingId, designActive, handoffDone, jobStatus, serverStartedAtMs]);

  const visibleSession = session && session.bookingId === bookingId ? session : null;
  const isRunning = Boolean(visibleSession && visibleSession.endedAtMs == null);

  useEffect(() => {
    if (!isRunning) {
      return undefined;
    }
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [isRunning]);

  const elapsedSeconds = visibleSession
    ? jobElapsedSeconds(visibleSession.startedAtMs, visibleSession.endedAtMs, nowMs)
    : 0;
  const clock = visibleSession ? formatJobElapsedClock(elapsedSeconds) : null;
  const elapsedLabel = clock;
  const elapsedAccessibilityLabel = visibleSession
    ? `${isRunning ? i18n.t('common.jobTimer') : i18n.t('common.jobFinishedIn')} ${formatJobElapsedSpoken(elapsedSeconds)}`
    : null;

  return {
    elapsedLabel,
    elapsedAccessibilityLabel,
    elapsedDone: Boolean(visibleSession && !isRunning),
    isRunning,
    nativeLinked,
    customerName: visibleSession?.customerName ?? customerName,
    serviceName: visibleSession?.serviceName ?? serviceName,
  };
}
