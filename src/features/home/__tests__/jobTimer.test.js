import { JOB_STATUS } from '../../bookings/constants/jobStatus';
import { NEXT_UP_LIFECYCLE_DESIGN_BOOKING_ID } from '../constants/nextUpLifecycleDesignMock';
import { resolveJobTimerTransition } from '../job-timer/resolveJobTimerTransition';
import { formatJobElapsedClock, jobElapsedSeconds } from '../job-timer/formatJobElapsed';
import { buildRunningJobTimerSession, parseJobStartedAtMs } from '../job-timer/jobTimerStorage';

const designId = NEXT_UP_LIFECYCLE_DESIGN_BOOKING_ID;

function transition(overrides) {
  return resolveJobTimerTransition({
    previous: null,
    bookingId: 'booking-1',
    jobStatus: JOB_STATUS.ON_THE_WAY,
    handoffDone: false,
    sessionBookingId: null,
    designActive: false,
    designBookingId: designId,
    ...overrides,
  });
}

describe('formatJobElapsedClock', () => {
  it('renders minutes and seconds, then hours', () => {
    expect(formatJobElapsedClock(0)).toBe('0:00');
    expect(formatJobElapsedClock(7)).toBe('0:07');
    expect(formatJobElapsedClock(75)).toBe('1:15');
    expect(formatJobElapsedClock(3600 + 61)).toBe('1:01:01');
    expect(formatJobElapsedClock(3 * 3600 + 5 * 60 + 9)).toBe('3:05:09');
  });

  it('measures elapsed time up to the frozen end', () => {
    expect(jobElapsedSeconds(1_000, null, 6_500)).toBe(5);
    expect(jobElapsedSeconds(1_000, 4_000, 9_000)).toBe(3);
  });
});

describe('resolveJobTimerTransition', () => {
  it('resumes a job that is already in progress when the screen first appears', () => {
    expect(
      transition({
        jobStatus: JOB_STATUS.IN_PROGRESS,
      }),
    ).toBe('resume');
  });

  it('starts when slide-to-start moves the same visit into progress', () => {
    expect(
      transition({
        previous: {
          bookingId: 'booking-1',
          jobStatus: JOB_STATUS.ON_THE_WAY,
          handoffDone: false,
        },
        jobStatus: JOB_STATUS.IN_PROGRESS,
      }),
    ).toBe('start');
  });

  it('does nothing while the same job keeps running', () => {
    expect(
      transition({
        previous: {
          bookingId: 'booking-1',
          jobStatus: JOB_STATUS.IN_PROGRESS,
          handoffDone: false,
        },
        jobStatus: JOB_STATUS.IN_PROGRESS,
        sessionBookingId: 'booking-1',
      }),
    ).toBe('none');
  });

  it('stops when the job is marked done and clears when the visit is reset', () => {
    expect(
      transition({
        previous: {
          bookingId: 'booking-1',
          jobStatus: JOB_STATUS.IN_PROGRESS,
          handoffDone: false,
        },
        jobStatus: JOB_STATUS.IN_PROGRESS,
        handoffDone: true,
        sessionBookingId: 'booking-1',
      }),
    ).toBe('stop');

    expect(
      transition({
        previous: {
          bookingId: designId,
          jobStatus: JOB_STATUS.IN_PROGRESS,
          handoffDone: false,
        },
        bookingId: designId,
        jobStatus: JOB_STATUS.ON_THE_WAY,
        designActive: true,
        sessionBookingId: designId,
      }),
    ).toBe('clear');
  });

  it('clears a design-preview timer when preview closes', () => {
    expect(
      transition({
        previous: {
          bookingId: designId,
          jobStatus: JOB_STATUS.IN_PROGRESS,
          handoffDone: false,
        },
        bookingId: 'booking-1',
        jobStatus: JOB_STATUS.NOT_STARTED,
        designActive: false,
        sessionBookingId: designId,
      }),
    ).toBe('clear');
  });

  it('leaves a real running timer alone while the design preview is idle', () => {
    expect(
      transition({
        previous: {
          bookingId: 'booking-1',
          jobStatus: JOB_STATUS.IN_PROGRESS,
          handoffDone: false,
        },
        bookingId: designId,
        jobStatus: JOB_STATUS.ON_THE_WAY,
        designActive: true,
        sessionBookingId: 'booking-1',
      }),
    ).toBe('none');
  });
});

describe('buildRunningJobTimerSession', () => {
  it('keeps the open session for this visit', () => {
    const stored = {
      bookingId: 'booking-1',
      customerName: 'Alex',
      serviceName: 'Wash',
      startedAtMs: 1000,
      endedAtMs: null,
    };
    expect(
      buildRunningJobTimerSession({
        bookingId: 'booking-1',
        stored,
        serverStartedAtMs: 5000,
        customerName: 'Alex',
        serviceName: 'Wash',
      }),
    ).toBe(stored);
  });

  it('uses the server start when this phone has no open session', () => {
    expect(parseJobStartedAtMs('2026-08-03T12:00:00.000Z')).toBe(
      Date.parse('2026-08-03T12:00:00.000Z'),
    );
    expect(parseJobStartedAtMs(null)).toBeNull();
    expect(
      buildRunningJobTimerSession({
        bookingId: 'booking-1',
        stored: null,
        serverStartedAtMs: 5000,
        customerName: 'Alex',
        serviceName: 'Wash',
      }),
    ).toEqual({
      bookingId: 'booking-1',
      customerName: 'Alex',
      serviceName: 'Wash',
      startedAtMs: 5000,
      endedAtMs: null,
    });
  });

  it('does not invent a timer when the server has not stamped a start', () => {
    expect(
      buildRunningJobTimerSession({
        bookingId: 'booking-1',
        stored: {
          bookingId: 'other',
          customerName: 'Sam',
          serviceName: 'Wash',
          startedAtMs: 1000,
          endedAtMs: null,
        },
        serverStartedAtMs: null,
        customerName: 'Alex',
        serviceName: 'Wash',
      }),
    ).toBeNull();
  });
});
