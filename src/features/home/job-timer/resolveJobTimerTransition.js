import { JOB_STATUS } from '../../bookings/constants/jobStatus';

/**
 * @typedef {'start' | 'resume' | 'stop' | 'clear' | 'none'} JobTimerTransition
 */

/**
 * Decides what the home job timer should do for this snapshot.
 * `start` is a fresh slide-to-start. `resume` reattaches a stored run on launch.
 * `stop` freezes the clock when the job is done. `clear` drops the session.
 *
 * @param {object} input
 * @param {{ bookingId?: string | null, jobStatus?: string | null, handoffDone?: boolean } | null} input.previous
 * @param {string | null | undefined} input.bookingId
 * @param {string | null | undefined} input.jobStatus
 * @param {boolean} input.handoffDone
 * @param {string | null | undefined} input.sessionBookingId
 * @param {boolean} input.designActive
 * @param {string} input.designBookingId
 * @returns {JobTimerTransition}
 */
export function resolveJobTimerTransition({
  previous,
  bookingId,
  jobStatus,
  handoffDone,
  sessionBookingId,
  designActive,
  designBookingId,
}) {
  const id = bookingId ? String(bookingId) : '';
  const status = jobStatus ?? null;
  const running = Boolean(id) && status === JOB_STATUS.IN_PROGRESS && !handoffDone;
  const wasRunning = Boolean(
    previous &&
    previous.bookingId === id &&
    previous.jobStatus === JOB_STATUS.IN_PROGRESS &&
    !previous.handoffDone,
  );
  const sessionIsDesign = Boolean(sessionBookingId) && sessionBookingId === designBookingId;
  const viewingDesign = Boolean(designActive) && id === designBookingId;

  if (!designActive && sessionIsDesign && !viewingDesign) {
    return 'clear';
  }

  if (sessionBookingId && sessionBookingId !== designBookingId && viewingDesign && !running) {
    return 'none';
  }

  if (
    running &&
    previous &&
    previous.bookingId === id &&
    previous.jobStatus !== JOB_STATUS.IN_PROGRESS
  ) {
    return 'start';
  }

  if (running && wasRunning) {
    return 'none';
  }

  if (!previous && running) {
    return 'resume';
  }

  if (wasRunning && !running) {
    if (status === JOB_STATUS.IN_PROGRESS && handoffDone) {
      return 'stop';
    }
    return 'clear';
  }

  if (
    sessionBookingId &&
    sessionBookingId === id &&
    !running &&
    (status === JOB_STATUS.COMPLETED ||
      (previous &&
        previous.jobStatus === JOB_STATUS.IN_PROGRESS &&
        status !== JOB_STATUS.IN_PROGRESS))
  ) {
    return 'clear';
  }

  return 'none';
}
