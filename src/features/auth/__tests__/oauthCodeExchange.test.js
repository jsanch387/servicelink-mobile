import * as WebBrowser from 'expo-web-browser';
import { supabase } from '../../../lib/supabase';
import { completeAuthSessionFromUrl, signInWithGoogleOAuth } from '../api/auth';

jest.mock('expo-web-browser', () => ({
  maybeCompleteAuthSession: jest.fn(),
  openAuthSessionAsync: jest.fn(),
}));

jest.mock('../../../lib/supabase', () => ({
  supabase: {
    auth: {
      exchangeCodeForSession: jest.fn(),
      verifyOtp: jest.fn(),
      setSession: jest.fn(),
      signInWithOAuth: jest.fn(),
      getSession: jest.fn(),
    },
  },
}));

const callbackFor = (code) => `servicelinkmobile://auth/callback?code=${code}`;

describe('OAuth code exchange', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('exchanges one code once when the browser result and the deep link both arrive', async () => {
    const callback = callbackFor('pkce-browser-and-link');
    let releaseExchange;
    supabase.auth.exchangeCodeForSession.mockImplementation(
      () =>
        new Promise((resolve) => {
          releaseExchange = resolve;
        }),
    );
    supabase.auth.signInWithOAuth.mockResolvedValue({
      data: { url: 'https://accounts.google.com/o/oauth2/auth' },
      error: null,
    });
    WebBrowser.openAuthSessionAsync.mockImplementation(async () => {
      void completeAuthSessionFromUrl(callback);
      return { type: 'success', url: callback };
    });

    const signIn = signInWithGoogleOAuth();
    await Promise.resolve();
    await Promise.resolve();

    expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledTimes(1);
    expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledWith('pkce-browser-and-link');

    releaseExchange({ error: null });
    await expect(signIn).resolves.toEqual({ error: null, cancelled: false });
    expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledTimes(1);
  });

  it('does not exchange the deep link again after the browser sign-in succeeds', async () => {
    const callback = callbackFor('pkce-late-link');
    supabase.auth.exchangeCodeForSession.mockResolvedValue({ error: null });
    supabase.auth.signInWithOAuth.mockResolvedValue({
      data: { url: 'https://accounts.google.com/o/oauth2/auth' },
      error: null,
    });
    WebBrowser.openAuthSessionAsync.mockResolvedValue({ type: 'success', url: callback });

    await expect(signInWithGoogleOAuth()).resolves.toEqual({ error: null, cancelled: false });
    await expect(completeAuthSessionFromUrl(callback)).resolves.toEqual({
      error: null,
      handled: true,
    });
    expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledTimes(1);
  });

  it('shares one in-flight exchange across two deep-link completions', async () => {
    const callback = callbackFor('pkce-two-links');
    let releaseExchange;
    supabase.auth.exchangeCodeForSession.mockImplementation(
      () =>
        new Promise((resolve) => {
          releaseExchange = resolve;
        }),
    );

    const first = completeAuthSessionFromUrl(callback);
    const second = completeAuthSessionFromUrl(callback);
    await Promise.resolve();

    expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledTimes(1);

    releaseExchange({ error: null });
    await expect(first).resolves.toEqual({ error: null, handled: true });
    await expect(second).resolves.toEqual({ error: null, handled: true });
    expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledTimes(1);
  });

  it('exchanges different codes separately', async () => {
    supabase.auth.exchangeCodeForSession.mockResolvedValue({ error: null });

    await completeAuthSessionFromUrl(callbackFor('code-a'));
    await completeAuthSessionFromUrl(callbackFor('code-b'));

    expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledTimes(2);
    expect(supabase.auth.exchangeCodeForSession).toHaveBeenNthCalledWith(1, 'code-a');
    expect(supabase.auth.exchangeCodeForSession).toHaveBeenNthCalledWith(2, 'code-b');
  });

  it('reuses a settled exchange for the same code, then allows a later code', async () => {
    jest.useFakeTimers();
    supabase.auth.exchangeCodeForSession.mockResolvedValue({ error: null });
    const callback = callbackFor('pkce-reuse-window');

    await completeAuthSessionFromUrl(callback);
    await completeAuthSessionFromUrl(callback);
    expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledTimes(1);

    await jest.advanceTimersByTimeAsync(10000);
    await completeAuthSessionFromUrl(callback);
    expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledTimes(2);
  });

  it('verifies one token hash once when the link arrives twice', async () => {
    const callback = 'servicelinkmobile://auth/callback?token_hash=hash-1&type=signup';
    let releaseVerify;
    supabase.auth.verifyOtp.mockImplementation(
      () =>
        new Promise((resolve) => {
          releaseVerify = resolve;
        }),
    );

    const first = completeAuthSessionFromUrl(callback);
    const second = completeAuthSessionFromUrl(callback);
    await Promise.resolve();
    expect(supabase.auth.verifyOtp).toHaveBeenCalledTimes(1);
    expect(supabase.auth.verifyOtp).toHaveBeenCalledWith({
      type: 'signup',
      token_hash: 'hash-1',
    });

    releaseVerify({ error: null });
    await Promise.all([first, second]);
    expect(supabase.auth.verifyOtp).toHaveBeenCalledTimes(1);
    expect(supabase.auth.exchangeCodeForSession).not.toHaveBeenCalled();
  });
});
