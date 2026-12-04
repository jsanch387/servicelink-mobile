import { parseReviewSettings } from '../fetchReviewSettings';

describe('parseReviewSettings', () => {
  it('reads the saved destination', () => {
    expect(parseReviewSettings({ success: true, reviewRequestDestination: 'google' })).toEqual({
      reviewRequestDestination: 'google',
    });
  });

  it('defaults an unknown destination to ServiceLink', () => {
    expect(parseReviewSettings({ success: true, reviewRequestDestination: 'other' })).toEqual({
      reviewRequestDestination: 'servicelink',
    });
  });

  it('rejects a failed payload', () => {
    expect(parseReviewSettings({ success: false, reviewRequestDestination: 'google' })).toBeNull();
    expect(parseReviewSettings(null)).toBeNull();
  });
});
