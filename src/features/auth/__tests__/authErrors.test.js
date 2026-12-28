import { i18n } from '../../../i18n';
import {
  getAuthErrorMessage,
  getAuthErrorHint,
  getLoginCodeSentMessage,
} from '../utils/authErrors';
import {
  formatLoginCodeScreenSubtitle,
  NO_EXISTING_SERVICELINK_ACCOUNT_CODE,
  NO_EXISTING_SERVICELINK_ACCOUNT_TITLE,
} from '../constants/existingAccountOnlyCopy';

describe('getAuthErrorMessage', () => {
  it('returns the existing-account title for typed errors', () => {
    const error = new Error(NO_EXISTING_SERVICELINK_ACCOUNT_TITLE);
    error.code = NO_EXISTING_SERVICELINK_ACCOUNT_CODE;

    expect(getAuthErrorMessage(error)).toBe(i18n.t('auth.noAccountTitle'));
  });

  it('maps Supabase otp_disabled to the existing-account title', () => {
    const error = new Error('Signups not allowed for otp');
    error.code = 'otp_disabled';

    expect(getAuthErrorMessage(error)).toBe(i18n.t('auth.noAccountTitle'));
    expect(getAuthErrorHint(error)).toBe(i18n.t('auth.noAccountHint'));
  });

  it('maps expired OTP errors', () => {
    expect(getAuthErrorMessage(new Error('Token has expired or is invalid'))).toBe(
      i18n.t('auth.codeExpired'),
    );
  });
});

describe('getLoginCodeSentMessage', () => {
  it('returns a neutral sent message', () => {
    expect(getLoginCodeSentMessage()).toBe(i18n.t('auth.codeSent'));
    expect(getLoginCodeSentMessage()).toMatch(/sent a login code/i);
  });
});

describe('formatLoginCodeScreenSubtitle', () => {
  it('uses the inbox copy when email is empty', () => {
    expect(formatLoginCodeScreenSubtitle('')).toBe(i18n.t('auth.sentCodeToInbox'));
  });

  it('interpolates email when present', () => {
    expect(formatLoginCodeScreenSubtitle('ada@example.com')).toBe(
      i18n.t('auth.sentCodeToEmail', { email: 'ada@example.com' }),
    );
  });
});
