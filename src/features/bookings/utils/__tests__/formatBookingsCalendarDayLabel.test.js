import { APP_LANGUAGE_EN, APP_LANGUAGE_ES } from '../../../../i18n/constants';
import { formatBookingsCalendarDayLabel } from '../formatBookingsCalendarDayLabel';

describe('formatBookingsCalendarDayLabel', () => {
  const date = new Date(2026, 11, 29);
  const now = new Date(2026, 11, 29);

  it('shows a short English day label without the year', () => {
    expect(formatBookingsCalendarDayLabel(date, APP_LANGUAGE_EN, { includeYear: true, now })).toBe(
      'Dec 29',
    );
  });

  it('shows a short Spanish day label without the year', () => {
    expect(formatBookingsCalendarDayLabel(date, APP_LANGUAGE_ES, { includeYear: true, now })).toBe(
      '29 Dic',
    );
  });

  it('adds the year when the date is not this year', () => {
    expect(
      formatBookingsCalendarDayLabel(new Date(2027, 0, 5), APP_LANGUAGE_EN, {
        includeYear: true,
        now,
      }),
    ).toBe('Jan 5, 2027');
    expect(
      formatBookingsCalendarDayLabel(new Date(2027, 0, 5), APP_LANGUAGE_ES, {
        includeYear: true,
        now,
      }),
    ).toBe('5 Ene 2027');
  });

  it('keeps the agenda label to month and day', () => {
    expect(formatBookingsCalendarDayLabel(date, APP_LANGUAGE_EN, { now })).toBe('Dec 29');
    expect(formatBookingsCalendarDayLabel(date, APP_LANGUAGE_ES, { now })).toBe('29 Dic');
  });
});
