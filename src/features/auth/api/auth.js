import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { i18n } from '../../../i18n';
import { supabase } from '../../../lib/supabase';

WebBrowser.maybeCompleteAuthSession();

/**
 * Native deep link for OAuth return and email-confirmation return.
 * Must match Android intent-filter / iOS URL scheme and Supabase Auth
 * → URL Configuration → Additional Redirect URLs (exactly this string).
 *
 * Use a fixed native URL (not Linking.createURL) so Supabase never receives a dev
 * URL that is not allowlisted — unlisted redirects fall back to your Site URL
 * (e.g. https://myservicelink.app), which looks like "Google sent me to my site".
 */
export const AUTH_SESSION_CALLBACK_URL = 'servicelinkmobile://auth/callback';

function getWebOAuthRedirectUrl() {
  if (typeof window === 'undefined') {
    return '';
  }
  const { origin, pathname } = window.location;
  if (!pathname || pathname === '/') {
    return origin;
  }
  return `${origin}${pathname.replace(/\/$/, '')}`;
}

/** Web + native redirect for Supabase OAuth (Google, Apple, etc.). */
export function getOAuthRedirectUrl() {
  if (Platform.OS === 'web') {
    return getWebOAuthRedirectUrl() || '';
  }
  return AUTH_SESSION_CALLBACK_URL;
}

/** @deprecated Use {@link getOAuthRedirectUrl}; kept for call sites that still import the old name. */
export function getGoogleOAuthRedirectUrl() {
  return getOAuthRedirectUrl();
}

/**
 * Where Supabase sends the user after they tap "confirm email" (and similar auth links).
 * Native uses the app scheme; web uses the current origin (allowlist those URLs in Supabase).
 */
export function getEmailConfirmationRedirectUrl() {
  if (Platform.OS === 'web') {
    const u = getWebOAuthRedirectUrl();
    return u || undefined;
  }
  return AUTH_SESSION_CALLBACK_URL;
}

/**
 * True when `url` is our auth session callback (e.g. email confirmation or OAuth return on native).
 */
export function isAuthSessionDeepLink(url) {
  if (!url || typeof url !== 'string') {
    return false;
  }
  try {
    const u = new URL(url.trim());
    if (u.protocol !== 'servicelinkmobile:') {
      return false;
    }
    const path = u.pathname.replace(/\/$/, '') || '/';
    return u.hostname === 'auth' && path === '/callback';
  } catch {
    return false;
  }
}

function parseOAuthUrlParams(url) {
  const out = {};
  const ingest = (segment) => {
    if (!segment) {
      return;
    }
    const s = segment.startsWith('#') ? segment.slice(1) : segment;
    const q = s.startsWith('?') ? s.slice(1) : s;
    if (!q) {
      return;
    }
    const sp = new URLSearchParams(q);
    sp.forEach((v, k) => {
      out[k] = v;
    });
  };

  try {
    const u = new URL(url);
    ingest(u.search);
    ingest(u.hash);
  } catch {
    const hashIdx = url.indexOf('#');
    const base = hashIdx >= 0 ? url.slice(0, hashIdx) : url;
    const queryIdx = base.indexOf('?');
    if (queryIdx >= 0) {
      ingest(base.slice(queryIdx));
    }
    if (hashIdx >= 0) {
      ingest(url.slice(hashIdx));
    }
  }
  return out;
}

/**
 * Android `singleTask` delivers the auth callback twice (browser result and Linking).
 * PKCE codes are single-use, so both paths must share one completion.
 * The entry stays briefly after it settles so a late second delivery does not exchange again.
 */
const oauthExchangeInflight = new Map();
const OAUTH_EXCHANGE_REUSE_MS = 10000;

/**
 * Set while `openAuthSessionAsync` is open. Android delivers the same callback
 * to Linking at the same time; that path waits for this result and then uses
 * the shared exchange instead of starting a second one.
 * @type {Promise<{ type?: string, url?: string }> | null}
 */
let browserOAuthResultPromise = null;

function oauthExchangeDedupeKey(params) {
  if (params.code) {
    return `code:${params.code}`;
  }
  if (params.token_hash) {
    return `token_hash:${params.token_hash}`;
  }
  if (params.access_token) {
    return `access_token:${params.access_token}`;
  }
  return null;
}

/** True when this callback is the second delivery of a code the first exchange already used. */
export function isStaleOAuthCallbackError(error) {
  if (!error) {
    return false;
  }
  const code = String(error.code ?? '').toLowerCase();
  const message = String(error.message ?? '').toLowerCase();
  return (
    code === 'flow_state_not_found' ||
    code === 'flow_state_expired' ||
    message.includes('flow state') ||
    message.includes('code verifier')
  );
}

async function clearStaleOAuthError(error) {
  if (!isStaleOAuthCallbackError(error)) {
    return error ?? null;
  }
  const { data } = await supabase.auth.getSession();
  if (data?.session?.user) {
    return null;
  }
  return error;
}

async function completeOAuthFromParams(params) {
  const oauthErr = params.error ?? params.error_code;
  if (oauthErr) {
    const desc = params.error_description;
    let message = String(oauthErr);
    if (typeof desc === 'string') {
      try {
        message = decodeURIComponent(desc.replace(/\+/g, ' '));
      } catch {
        message = desc;
      }
    }
    return { error: new Error(message) };
  }

  if (params.code) {
    return supabase.auth.exchangeCodeForSession(params.code);
  }
  if (params.token_hash && params.type) {
    return supabase.auth.verifyOtp({
      type: params.type,
      token_hash: params.token_hash,
    });
  }
  if (params.access_token && params.refresh_token) {
    return supabase.auth.setSession({
      access_token: params.access_token,
      refresh_token: params.refresh_token,
    });
  }

  return { error: new Error(i18n.t('auth.invalidSession')) };
}

async function finishOAuthFromUrl(url) {
  const params = parseOAuthUrlParams(url);
  const key = oauthExchangeDedupeKey(params);
  if (!key) {
    return completeOAuthFromParams(params);
  }

  const existing = oauthExchangeInflight.get(key);
  if (existing) {
    return existing;
  }

  // Register before any await so the Linking path and the browser result share this promise.
  const pending = completeOAuthFromParams(params);
  oauthExchangeInflight.set(key, pending);
  pending.finally(() => {
    setTimeout(() => {
      if (oauthExchangeInflight.get(key) === pending) {
        oauthExchangeInflight.delete(key);
      }
    }, OAUTH_EXCHANGE_REUSE_MS);
  });
  return pending;
}

/**
 * Completes email confirmation (or other Supabase redirects) on native when the app opens
 * {@link AUTH_SESSION_CALLBACK_URL}. No-ops for other URLs. Web uses `detectSessionInUrl` on the Supabase client.
 */
export async function completeAuthSessionFromUrl(url) {
  if (!url || typeof url !== 'string') {
    return { error: null, handled: false };
  }
  if (Platform.OS === 'web') {
    return { error: null, handled: false };
  }
  if (!isAuthSessionDeepLink(url)) {
    return { error: null, handled: false };
  }
  if (browserOAuthResultPromise) {
    const browserResult = await browserOAuthResultPromise;
    const params = parseOAuthUrlParams(url);
    const browserCode = browserResult?.url ? parseOAuthUrlParams(browserResult.url).code : null;
    if (
      browserResult?.type === 'success' &&
      browserCode &&
      params.code &&
      params.code === browserCode
    ) {
      return { error: null, handled: true };
    }
  }
  const result = await finishOAuthFromUrl(url);
  if (result?.error) {
    const error = await clearStaleOAuthError(result.error);
    if (!error) {
      return { error: null, handled: true };
    }
    return { error, handled: true };
  }
  return { error: null, handled: true };
}

/**
 * Supabase OAuth (PKCE on native, browser redirect on web). Same flow for Google and Apple.
 *
 * @param {'google' | 'apple'} provider
 * @param {string} providerLabel User-facing name for errors ("Google", "Apple").
 */
export async function signInWithOAuthProvider(provider, providerLabel) {
  const redirectTo = getOAuthRedirectUrl();

  if (Platform.OS === 'web') {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: redirectTo || undefined,
      },
    });
    return { error, cancelled: false };
  }

  const { data, error: oauthUrlError } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
      skipBrowserRedirect: true,
      // @supabase/auth-js does not forward skipBrowserRedirect onto the authorize
      // URL; GoTrue needs skip_http_redirect so the in-app browser follows the
      // provider instead of an immediate HTTP redirect chain.
      queryParams: {
        skip_http_redirect: 'true',
      },
    },
  });

  if (oauthUrlError) {
    return { error: oauthUrlError, cancelled: false };
  }
  if (!data?.url) {
    return {
      error: new Error(i18n.t('errors.couldNotStartSignIn', { provider: providerLabel })),
      cancelled: false,
    };
  }

  let resolveBrowserOAuthResult;
  const browserOAuthResult = new Promise((resolve) => {
    resolveBrowserOAuthResult = resolve;
  });
  browserOAuthResultPromise = browserOAuthResult;
  let result;
  try {
    result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  } catch (error) {
    resolveBrowserOAuthResult({ type: 'dismiss' });
    if (browserOAuthResultPromise === browserOAuthResult) {
      browserOAuthResultPromise = null;
    }
    throw error;
  }
  resolveBrowserOAuthResult(result);

  const releaseBrowserResult = () => {
    if (browserOAuthResultPromise === browserOAuthResult) {
      browserOAuthResultPromise = null;
    }
  };

  if (result.type === 'cancel' || result.type === 'dismiss') {
    releaseBrowserResult();
    return { error: null, cancelled: true };
  }

  if (result.type !== 'success' || !result.url) {
    releaseBrowserResult();
    return { error: new Error(`${providerLabel} sign-in was not completed.`), cancelled: false };
  }

  const { error: sessionError } = await finishOAuthFromUrl(result.url);
  setTimeout(releaseBrowserResult, OAUTH_EXCHANGE_REUSE_MS);
  if (sessionError) {
    const error = await clearStaleOAuthError(sessionError);
    return { error, cancelled: false };
  }
  return { error: null, cancelled: false };
}

export async function signInWithGoogleOAuth() {
  return signInWithOAuthProvider('google', 'Google');
}

export async function signInWithAppleOAuth() {
  return signInWithOAuthProvider('apple', 'Apple');
}

/**
 * Client-side Supabase Auth helpers. Import from here (not `supabase` directly)
 * so call sites stay consistent and we can add logging or retries in one place.
 */

export async function signInWithEmailPassword(email, password) {
  return supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
}

/**
 * Sends a one-time email sign-in code (not a magic link).
 * Requires Supabase Email template to include `{{ .Token }}` — see auth README.
 * Login-only: does not create new auth users.
 */
export async function sendEmailLoginOtp(email) {
  const trimmed = String(email ?? '').trim();
  if (!trimmed) {
    return { data: null, error: new Error(i18n.t('auth.emailRequired')) };
  }
  return supabase.auth.signInWithOtp({
    email: trimmed,
    options: {
      shouldCreateUser: false,
    },
  });
}

/**
 * Verifies the 6-digit email OTP and establishes a session.
 */
export async function verifyEmailLoginOtp(email, token) {
  const trimmedEmail = String(email ?? '').trim();
  const trimmedToken = String(token ?? '').trim();
  if (!trimmedEmail) {
    return { data: null, error: new Error(i18n.t('auth.emailRequired')) };
  }
  if (!trimmedToken) {
    return { data: null, error: new Error(i18n.t('auth.enterLoginCodeFromEmail')) };
  }
  return supabase.auth.verifyOtp({
    email: trimmedEmail,
    token: trimmedToken,
    type: 'email',
  });
}

export async function signUpWithEmailPassword(email, password, caller = {}) {
  const { options: userOptions, ...ignored } = caller;
  void ignored;
  const emailRedirectTo = userOptions?.emailRedirectTo ?? getEmailConfirmationRedirectUrl();
  return supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      ...(userOptions ?? {}),
      emailRedirectTo,
    },
  });
}

export async function resendSignupConfirmationEmail(email) {
  const trimmed = String(email ?? '').trim();
  if (!trimmed) {
    return { data: null, error: new Error(i18n.t('auth.emailRequired')) };
  }
  const emailRedirectTo = getEmailConfirmationRedirectUrl();
  return supabase.auth.resend({
    type: 'signup',
    email: trimmed,
    options: emailRedirectTo ? { emailRedirectTo } : undefined,
  });
}

export async function signOut() {
  return supabase.auth.signOut();
}

export function getSession() {
  return supabase.auth.getSession();
}

/**
 * True when a failed auth request is probably offline / transient — do not clear the session.
 */
function isLikelyTransientNetworkAuthError(error) {
  if (!error) {
    return false;
  }
  const name = String(error.name || '');
  if (name === 'AuthRetryableFetchError') {
    return true;
  }
  const msg = String(error.message || '').toLowerCase();
  if (msg.includes('network request failed')) {
    return true;
  }
  if (msg.includes('failed to fetch')) {
    return true;
  }
  if (msg.includes('timeout')) {
    return true;
  }
  return false;
}

/**
 * Validates the persisted session against Supabase (GET /user). If the account was removed
 * or the JWT is no longer accepted, clears the local session. Returns whether the client
 * was signed out.
 */
export async function validateSessionWithServerOrSignOut() {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) {
    return false;
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (!error && user) {
    return false;
  }

  if (error && isLikelyTransientNetworkAuthError(error)) {
    return false;
  }

  await supabase.auth.signOut({ scope: 'local' });
  return true;
}

export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange(callback);
}
