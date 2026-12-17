import { Platform } from 'react-native';
import { fetchConfirmedBookingsFromToday } from '../../api/bookings';
import { markPhoneCalendarSynced, readPhoneCalendarSyncRecord } from '../phoneCalendarSyncStorage';
import {
  eventsForUpcomingBookings,
  refreshPhoneCalendar,
  syncJobsToPhoneCalendar,
} from '../syncJobsToPhoneCalendar';

jest.mock('expo-calendar/legacy', () => ({
  requestCalendarPermissionsAsync: jest.fn(),
  getCalendarPermissionsAsync: jest.fn(),
  getCalendarsAsync: jest.fn(),
  getEventsAsync: jest.fn(async () => []),
  createCalendarAsync: jest.fn(),
  createEventAsync: jest.fn(),
  updateEventAsync: jest.fn(),
  updateCalendarAsync: jest.fn(),
  deleteCalendarAsync: jest.fn(),
  deleteEventAsync: jest.fn(),
  getSourcesAsync: jest.fn(async () => []),
  EntityTypes: { EVENT: 'event' },
  CalendarAccessLevel: { OWNER: 'owner' },
  SourceType: { LOCAL: 'local', CALDAV: 'caldav' },
}));

jest.mock('../../api/bookings', () => {
  const actual = jest.requireActual('../../api/bookings');
  return {
    ...actual,
    fetchConfirmedBookingsFromToday: jest.fn(),
  };
});

jest.mock('../phoneCalendarSyncStorage', () => ({
  markPhoneCalendarSynced: jest.fn(),
  readPhoneCalendarSyncRecord: jest.fn(async () => null),
}));

const Calendar = require('expo-calendar/legacy');

const booking = {
  id: 'b1',
  customer_name: 'Jane Doe',
  service_name: 'Signature Shine',
  scheduled_date: '2099-01-15',
  start_time: '09:00:00',
  duration_minutes: 60,
  status: 'confirmed',
  customer_street_address: '12 Oak St',
  customer_city: 'Austin',
  customer_state: 'TX',
  customer_zip: '78701',
};

describe('eventsForUpcomingBookings', () => {
  it('builds a phone event from a booking row', () => {
    const [event] = eventsForUpcomingBookings([booking]);
    expect(event.title).toBe('Signature Shine');
    expect(event.location).toBe('12 Oak St, Austin, TX 78701');
    expect(event.notes).toBe('Jane Doe');
  });

  it('drops a booking that has no date', () => {
    expect(eventsForUpcomingBookings([{ ...booking, scheduled_date: '' }])).toEqual([]);
  });
});

describe('syncJobsToPhoneCalendar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Platform.OS = 'ios';
    Calendar.requestCalendarPermissionsAsync.mockResolvedValue({
      granted: true,
      canAskAgain: true,
    });
    Calendar.getCalendarsAsync.mockResolvedValue([
      { id: 'cal-1', title: 'ServiceLink', allowsModifications: true },
    ]);
    Calendar.createEventAsync.mockResolvedValue('event-1');
    Calendar.getEventsAsync.mockResolvedValue([]);
    Calendar.updateEventAsync.mockResolvedValue('event-1');
    readPhoneCalendarSyncRecord.mockResolvedValue(null);
    fetchConfirmedBookingsFromToday.mockResolvedValue({ data: [booking], error: null });
    markPhoneCalendarSynced.mockResolvedValue(undefined);
  });

  it('writes upcoming jobs into the existing ServiceLink calendar and remembers the sync', async () => {
    await syncJobsToPhoneCalendar({
      userId: 'user-1',
      businessId: 'biz-1',
      assignedUserId: null,
    });

    expect(Calendar.requestCalendarPermissionsAsync).toHaveBeenCalledWith();
    expect(Calendar.createEventAsync).toHaveBeenCalledWith(
      'cal-1',
      expect.objectContaining({
        title: 'Signature Shine',
        location: '12 Oak St, Austin, TX 78701',
      }),
    );
    expect(Calendar.createCalendarAsync).not.toHaveBeenCalled();
    expect(markPhoneCalendarSynced).toHaveBeenCalledWith(
      'user-1',
      expect.objectContaining({
        b1: expect.objectContaining({ eventId: 'event-1' }),
      }),
    );
  });

  it('removes a second copy of the same job', async () => {
    const [event] = eventsForUpcomingBookings([booking]);
    Calendar.getCalendarsAsync.mockResolvedValue([
      { id: 'cal-1', title: 'ServiceLink', allowsModifications: true },
      { id: 'google', title: 'Work', allowsModifications: true, isPrimary: true },
    ]);
    Calendar.getEventsAsync.mockResolvedValue([
      { id: 'keep', calendarId: 'cal-1', title: event.title, startDate: event.startDate },
      { id: 'copy', calendarId: 'google', title: event.title, startDate: event.startDate },
    ]);

    await syncJobsToPhoneCalendar({ userId: 'user-1', businessId: 'biz-1' });

    expect(Calendar.deleteEventAsync).toHaveBeenCalledWith('copy');
    expect(Calendar.createEventAsync).not.toHaveBeenCalled();
  });

  it('reuses a ServiceLink event that is already on the phone', async () => {
    const [event] = eventsForUpcomingBookings([booking]);
    Calendar.getEventsAsync.mockResolvedValue([
      { id: 'already', title: event.title, startDate: event.startDate },
    ]);

    await syncJobsToPhoneCalendar({ userId: 'user-1', businessId: 'biz-1' });

    expect(Calendar.createEventAsync).not.toHaveBeenCalled();
    expect(markPhoneCalendarSynced).toHaveBeenCalledWith(
      'user-1',
      expect.objectContaining({
        b1: expect.objectContaining({ eventId: 'already' }),
      }),
    );
  });

  it('keeps the ServiceLink calendar the user already turned on', async () => {
    Platform.OS = 'android';
    Calendar.getCalendarsAsync.mockResolvedValue([
      {
        id: 'hidden',
        title: 'ServiceLink',
        allowsModifications: true,
        isVisible: false,
        color: '#FAFAFA',
      },
      {
        id: 'visible',
        title: 'ServiceLink',
        allowsModifications: true,
        isVisible: true,
        color: '#4285F4',
      },
    ]);

    await syncJobsToPhoneCalendar({ userId: 'user-1', businessId: 'biz-1' });

    expect(Calendar.deleteCalendarAsync).toHaveBeenCalledWith('hidden');
    expect(Calendar.createCalendarAsync).not.toHaveBeenCalled();
    expect(Calendar.createEventAsync).toHaveBeenCalledWith(
      'visible',
      expect.objectContaining({ title: 'Signature Shine' }),
    );
  });

  it('writes a new Android job onto the calendar the phone already shows', async () => {
    Platform.OS = 'android';
    const [event] = eventsForUpcomingBookings([booking]);
    Calendar.getCalendarsAsync.mockResolvedValue([
      {
        id: 'google',
        title: 'Personal',
        allowsModifications: true,
        isVisible: true,
        isPrimary: true,
        source: { type: 'com.google', isLocalAccount: false },
      },
      {
        id: 'cal-1',
        title: 'ServiceLink',
        allowsModifications: true,
        isVisible: true,
        color: '#4285F4',
      },
    ]);
    Calendar.getEventsAsync
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { id: 'event-1', calendarId: 'google', title: event.title, startDate: event.startDate },
      ]);

    await syncJobsToPhoneCalendar({ userId: 'user-1', businessId: 'biz-1' });

    expect(Calendar.createEventAsync).toHaveBeenCalledWith(
      'google',
      expect.objectContaining({ title: 'Signature Shine' }),
    );
    expect(Calendar.deleteCalendarAsync).toHaveBeenCalledWith('cal-1');
  });

  it('puts a missing job back on the same Android calendar', async () => {
    Platform.OS = 'android';
    Calendar.getCalendarPermissionsAsync.mockResolvedValue({ granted: false });
    Calendar.requestCalendarPermissionsAsync.mockResolvedValue({ granted: true });
    readPhoneCalendarSyncRecord.mockResolvedValue({
      enabled: true,
      events: { b1: { eventId: 'deleted-on-phone', fingerprint: 'stored' } },
    });

    await refreshPhoneCalendar({ userId: 'user-1', businessId: 'biz-1' });

    expect(Calendar.createEventAsync).toHaveBeenCalledWith(
      'cal-1',
      expect.objectContaining({ title: 'Signature Shine' }),
    );
  });

  it('adds a job created after the phone calendar was connected', async () => {
    readPhoneCalendarSyncRecord.mockResolvedValue({
      enabled: true,
      events: { b1: { eventId: 'already', fingerprint: 'stored' } },
    });
    Calendar.getCalendarPermissionsAsync.mockResolvedValue({ granted: true });
    const [existing] = eventsForUpcomingBookings([booking]);
    const created = {
      ...booking,
      id: 'b2',
      service_name: 'Interior Detail',
      start_time: '11:00:00',
    };
    fetchConfirmedBookingsFromToday.mockResolvedValue({
      data: [booking, created],
      error: null,
    });
    Calendar.getEventsAsync.mockResolvedValue([
      { id: 'already', title: existing.title, startDate: existing.startDate },
    ]);

    await refreshPhoneCalendar({ userId: 'user-1', businessId: 'biz-1' });

    expect(Calendar.requestCalendarPermissionsAsync).not.toHaveBeenCalled();
    expect(Calendar.createEventAsync).toHaveBeenCalledWith(
      'cal-1',
      expect.objectContaining({ title: 'Interior Detail' }),
    );
  });

  it('creates a ServiceLink calendar when the phone does not have one', async () => {
    Calendar.getCalendarsAsync.mockResolvedValue([]);
    Calendar.getSourcesAsync.mockResolvedValue([{ id: 'src-1', type: 'local', name: 'Default' }]);
    Calendar.createCalendarAsync.mockResolvedValue('cal-new');

    await syncJobsToPhoneCalendar({ userId: 'user-1', businessId: 'biz-1' });

    expect(Calendar.createCalendarAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'ServiceLink',
        sourceId: 'src-1',
      }),
    );
    expect(Calendar.createEventAsync).toHaveBeenCalledWith('cal-new', expect.any(Object));
  });

  it('does not write events when calendar access is denied', async () => {
    Calendar.requestCalendarPermissionsAsync.mockResolvedValue({
      granted: false,
      canAskAgain: false,
    });

    await expect(
      syncJobsToPhoneCalendar({ userId: 'user-1', businessId: 'biz-1' }),
    ).rejects.toMatchObject({ code: 'denied', canAskAgain: false });

    expect(Calendar.createEventAsync).not.toHaveBeenCalled();
    expect(markPhoneCalendarSynced).not.toHaveBeenCalled();
  });

  it('leaves the card available when there are no upcoming jobs', async () => {
    fetchConfirmedBookingsFromToday.mockResolvedValue({ data: [], error: null });

    await expect(
      syncJobsToPhoneCalendar({ userId: 'user-1', businessId: 'biz-1' }),
    ).rejects.toMatchObject({ code: 'empty' });

    expect(markPhoneCalendarSynced).not.toHaveBeenCalled();
  });
});
