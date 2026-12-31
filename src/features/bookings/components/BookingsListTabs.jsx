import { useTranslation } from 'react-i18next';
import { BookingsCalendarGranularityTabs } from './BookingsCalendarGranularityTabs';
import { BOOKINGS_FILTER_OPTIONS } from '../constants';

/** Upcoming · Past · Canceled, using the same pill as Day · Week · Month. */
export function BookingsListTabs({ value, onChange }) {
  const { t } = useTranslation();

  return (
    <BookingsCalendarGranularityTabs
      accessibilityLabelFor={(_option, label) => t('bookings.filterA11y', { label })}
      options={BOOKINGS_FILTER_OPTIONS}
      value={value}
      onChange={onChange}
    />
  );
}
