import { i18n } from '../../../i18n';
import { safeUserFacingMessage } from '../../../utils/safeUserFacingMessage';
import { NO_EXISTING_SERVICELINK_ACCOUNT_CODE } from '../constants/existingAccountOnlyCopy';

function authFallback() {
  return i18n.t('auth.fallbackError');
}

function isNoExistingAccountError(error) {
  if (error == null) {
    return false;
  }
  if (typeof error === 'string') {
    return isNoExistingAccountMessage(error);
  }
  if (error.code === NO_EXISTING_SERVICELINK_ACCOUNT_CODE) {
    return true;
  }
  const code = String(error.code ?? '').toLowerCase();
  if (code === 'otp_disabled' || code === 'signup_disabled' || code === 'user_not_found') {
    return true;
  }
  const msg = String(error.message ?? '');
  return isNoExistingAccountMessage(msg);
}

function isNoExistingAccountMessage(message) {
  const lower = message.toLowerCase();
  return (
    lower.includes('no account for this email') ||
    lower.includes('no account found') ||
    lower.includes('signups not allowed for otp') ||
    lower.includes('signups not allowed') ||
    lower.includes('signup is disabled') ||
    lower.includes('user not found')
  );
}

/**
 * Normalize Supabase Auth errors (or unknown throws) for UI copy.
 */
export function getAuthErrorMessage(error) {
  if (error == null) {
    return authFallback();
  }
  if (typeof error === 'string') {
    if (isNoExistingAccountMessage(error)) {
      return i18n.t('auth.noAccountTitle');
    }
    return safeUserFacingMessage(error, { fallback: authFallback() });
  }

  if (isNoExistingAccountError(error)) {
    return i18n.t('auth.noAccountTitle');
  }

  const msg = error.message?.trim();
  if (msg) {
    const lower = msg.toLowerCase();
    if (lower.includes('email not confirmed')) {
      return i18n.t('auth.confirmEmailFirst');
    }
    if (lower.includes('invalid login credentials')) {
      return i18n.t('auth.invalidCredentials');
    }
    if (lower.includes('token has expired') || lower.includes('otp_expired')) {
      return i18n.t('auth.codeExpired');
    }
    if (
      lower.includes('invalid') &&
      (lower.includes('token') || lower.includes('otp') || lower.includes('code'))
    ) {
      return i18n.t('auth.codeIncorrect');
    }
    return safeUserFacingMessage(msg, { fallback: authFallback() });
  }
  return authFallback();
}

/** Muted second line for no-account errors (login field). */
export function getAuthErrorHint(error) {
  if (isNoExistingAccountError(error)) {
    return i18n.t('auth.noAccountHint');
  }
  return null;
}

/** Shown after send-code succeeds (avoids email enumeration). */
export function getLoginCodeSentMessage() {
  return i18n.t('auth.codeSent');
}
