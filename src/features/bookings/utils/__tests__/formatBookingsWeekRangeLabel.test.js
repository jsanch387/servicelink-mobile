import { APP_LANGUAGE_EN, APP_LANGUAGE_ES } from '../../../../i18n/constants';
import { weekDaysFromAnchor } from '../calendarRange';
import {
  bookingsWeekdayLetters,
  formatBookingsWeekRangeLabel,
} from '../formatBookingsWeekRangeLabel';

describe('formatBookingsWeekRangeLabel', () => {
  it('keeps the English week range', () => {
    const days = weekDaysFromAnchor(new Date(2026, 11, 15));
    expect(formatBookingsWeekRangeLabel(days, APP_LANGUAGE_EN)).toBe('Dec 13 – 19, 2026');
  });

  it('uses Spanish month names on the week range', () => {
    const days = weekDaysFromAnchor(new Date(2026, 11, 15));
    expect(formatBookingsWeekRangeLabel(days, APP_LANGUAGE_ES)).toBe('13 Dic – 19, 2026');
  });

  it('shows both Spanish months when the week crosses a month', () => {
    const days = weekDaysFromAnchor(new Date(2026, 11, 29));
    expect(formatBookingsWeekRangeLabel(days, APP_LANGUAGE_EN)).toBe('Dec 27 – Jan 2, 2027');
    expect(formatBookingsWeekRangeLabel(days, APP_LANGUAGE_ES)).toBe('27 Dic – 2 Ene 2027');
  });
});

describe('bookingsWeekdayLetters', () => {
  it('uses Spanish weekday letters', () => {
    expect(bookingsWeekdayLetters(APP_LANGUAGE_ES)).toEqual(['D', 'L', 'M', 'M', 'J', 'V', 'S']);
  });
});
