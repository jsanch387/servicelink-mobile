import {
  actualDurationLabel,
  formatActualDuration,
  formatActualDurationCompact,
  formatActualDurationSpoken,
  readActualDurationSeconds,
} from '../utils/formatActualDuration';

describe('formatActualDuration', () => {
  it('formats multi-hour visits as h:mm:ss', () => {
    expect(formatActualDuration(11109)).toBe('3:05:09');
    expect(formatActualDurationSpoken(11109)).toBe('3 hours 5 minutes 9 seconds');
  });

  it('formats under an hour as m:ss', () => {
    expect(formatActualDuration(75)).toBe('1:15');
    expect(formatActualDuration(0)).toBe('0:00');
  });

  it('writes a sealed visit in words so it does not look like a clock time', () => {
    expect(formatActualDurationCompact(555)).toBe('9 min 15 sec');
    expect(formatActualDurationCompact(11109)).toBe('3 hrs 5 min 9 sec');
    expect(formatActualDurationCompact(3600)).toBe('1 hr');
    expect(formatActualDurationCompact(0)).toBe('0 sec');
    expect(formatActualDurationCompact(null)).toBeNull();
  });

  it('returns null instead of inventing a duration', () => {
    expect(readActualDurationSeconds(null)).toBeNull();
    expect(readActualDurationSeconds(undefined)).toBeNull();
    expect(readActualDurationSeconds('')).toBeNull();
    expect(readActualDurationSeconds(-1)).toBeNull();
    expect(formatActualDuration(null)).toBeNull();
    expect(actualDurationLabel({ duration_minutes: 180 })).toBeNull();
    expect(actualDurationLabel({ actual_duration_seconds: '11109' })).toBe('3:05:09');
  });
});
