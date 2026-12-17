/**
 * Opens the iOS or Android calendar sheet with one visit filled in.
 * The person picks the calendar and confirms. We do not read their other events.
 *
 * @param {{ title: string, startDate: Date, endDate: Date, location?: string, notes?: string }} event
 */
export async function addBookingToPhoneCalendar(event) {
  const { createEventInCalendarAsync } = await import('expo-calendar/legacy');
  return createEventInCalendarAsync({
    title: event.title,
    startDate: event.startDate,
    endDate: event.endDate,
    location: event.location,
    notes: event.notes,
  });
}

/**
 * The running binary was built before expo-calendar was linked.
 *
 * @param {unknown} error
 */
export function isCalendarModuleMissing(error) {
  const message = String(
    error && typeof error === 'object' && 'message' in error ? error.message : (error ?? ''),
  );
  const code = error && typeof error === 'object' && 'code' in error ? error.code : '';
  return (
    code === 'ERR_UNAVAILABLE' ||
    /not available|cannot find native module|ExpoCalendar/i.test(message)
  );
}
