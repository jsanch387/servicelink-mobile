import { BookingsCalendarGranularityTabs } from './BookingsCalendarGranularityTabs';
import { BOOKINGS_FILTER_OPTIONS } from '../constants';

/** Upcoming · Past · Canceled, using the same pill as Day · Week · Month. */
export function BookingsListTabs({ value, onChange }) {
  return (
    <BookingsCalendarGranularityTabs
      accessibilityLabelFor={(option) => `${option.label} appointments`}
      options={BOOKINGS_FILTER_OPTIONS}
      value={value}
      onChange={onChange}
    />
  );
}
