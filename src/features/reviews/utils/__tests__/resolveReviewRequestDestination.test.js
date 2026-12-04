import {
  isGoogleReviewDestinationEnabled,
  resolveDisplayedReviewRequestDestination,
} from '../resolveReviewRequestDestination';

describe('resolveDisplayedReviewRequestDestination', () => {
  it('keeps a Google destination when Google is connected', () => {
    expect(resolveDisplayedReviewRequestDestination('google', true)).toBe('google');
  });

  it('shows ServiceLink when a disconnected shop still has Google stored', () => {
    expect(resolveDisplayedReviewRequestDestination('google', false)).toBe('servicelink');
  });

  it('defaults anything else to ServiceLink', () => {
    expect(resolveDisplayedReviewRequestDestination('servicelink', true)).toBe('servicelink');
    expect(resolveDisplayedReviewRequestDestination(null, null)).toBe('servicelink');
  });
});

describe('isGoogleReviewDestinationEnabled', () => {
  it('enables Google only while the connection is active', () => {
    expect(isGoogleReviewDestinationEnabled(true)).toBe(true);
    expect(isGoogleReviewDestinationEnabled(false)).toBe(false);
    expect(isGoogleReviewDestinationEnabled(null)).toBe(false);
  });
});
