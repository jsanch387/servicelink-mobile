import { buildPhoneCalendarEvent } from '../utils/buildPhoneCalendarEvent';

describe('buildPhoneCalendarEvent', () => {
  it('uses the customer, service, address, notes, and duration', () => {
    const event = buildPhoneCalendarEvent({
      customerName: 'Jane Doe',
      serviceName: 'Signature Shine',
      scheduledDate: '2026-04-04',
      startTime: '10:00:00',
      durationMinutes: 90,
      address: '12 Oak St, Austin, TX',
      notes: 'Gate code 4412',
    });

    expect(event.title).toBe('Signature Shine');
    expect(event.location).toBe('12 Oak St, Austin, TX');
    expect(event.notes).toBe('Jane Doe\n\nGate code 4412');
    expect(event.endDate.getTime() - event.startDate.getTime()).toBe(90 * 60 * 1000);
    expect(event.startDate.getHours()).toBe(10);
    expect(event.startDate.getMinutes()).toBe(0);
  });

  it('defaults a missing duration to one hour and skips blank extras', () => {
    const event = buildPhoneCalendarEvent({
      customerName: 'Walk-in customer',
      serviceName: 'Detail package',
      scheduledDate: '2026-04-04',
      startTime: '15:30:00',
      durationMinutes: 0,
      address: '   ',
      notes: '',
    });

    expect(event.title).toBe('Appointment');
    expect(event.location).toBeUndefined();
    expect(event.notes).toBeUndefined();
    expect(event.endDate.getTime() - event.startDate.getTime()).toBe(60 * 60 * 1000);
  });

  it('uses the customer as the title when there is no service name', () => {
    const event = buildPhoneCalendarEvent({
      customerName: 'Jane Doe',
      serviceName: 'Detail package',
      scheduledDate: '2026-04-04',
      startTime: '11:00:00',
      notes: 'Side gate',
    });

    expect(event.title).toBe('Jane Doe');
    expect(event.notes).toBe('Side gate');
  });

  it('uses the service as the title when there is no customer name', () => {
    const event = buildPhoneCalendarEvent({
      customerName: 'Walk-in customer',
      serviceName: 'Exterior Wash',
      scheduledDate: '2026-04-04',
      startTime: '09:00:00',
      notes: 'Bring towels',
    });

    expect(event.title).toBe('Exterior Wash');
    expect(event.notes).toBe('Bring towels');
  });

  it('returns null when the visit has no date', () => {
    expect(
      buildPhoneCalendarEvent({
        customerName: 'Jane Doe',
        scheduledDate: '',
        startTime: '10:00:00',
      }),
    ).toBeNull();
  });
});
