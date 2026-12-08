import { Platform } from 'react-native';
import { supabase } from '../../../lib/supabase';
import { ensureUserProfileRow } from '../api/ensureUserProfile';
import { NO_EXISTING_SERVICELINK_ACCOUNT_CODE } from '../constants/existingAccountOnlyCopy';

const mockMaybeSingle = jest.fn();
const mockSetHeader = jest.fn();

jest.mock('../../../lib/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => {
          const chain = {
            maybeSingle: mockMaybeSingle,
            setHeader: mockSetHeader,
          };
          mockSetHeader.mockImplementation(() => chain);
          return chain;
        }),
      })),
    })),
  },
}));

describe('ensureUserProfileRow', () => {
  const originalOs = Platform.OS;
  const session = { user: { id: 'user-1' } };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    Platform.OS = originalOs;
    jest.useRealTimers();
  });

  it('on iOS treats a missing profile as no account without a second read', async () => {
    Platform.OS = 'ios';
    mockMaybeSingle.mockResolvedValue({ data: null, error: null });

    let settled = false;
    const pending = ensureUserProfileRow(session).then((result) => {
      settled = true;
      return result;
    });
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });

    expect(settled).toBe(true);
    const result = await pending;
    expect(result.ok).toBe(false);
    expect(result.error.code).toBe(NO_EXISTING_SERVICELINK_ACCOUNT_CODE);
    expect(mockMaybeSingle).toHaveBeenCalledTimes(1);
  });

  it('on Android retries an empty profile read once and accepts the row', async () => {
    jest.useFakeTimers();
    Platform.OS = 'android';
    mockMaybeSingle
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: { user_id: 'user-1' }, error: null });

    const pending = ensureUserProfileRow(session);
    await jest.advanceTimersByTimeAsync(600);

    await expect(pending).resolves.toEqual({ ok: true });
    expect(mockMaybeSingle).toHaveBeenCalledTimes(2);
    expect(supabase.from).toHaveBeenCalledWith('profiles');
  });

  it('on Android reports no account when the retry is still empty', async () => {
    jest.useFakeTimers();
    Platform.OS = 'android';
    mockMaybeSingle.mockResolvedValue({ data: null, error: null });

    const pending = ensureUserProfileRow(session);
    await jest.advanceTimersByTimeAsync(600);

    const result = await pending;
    expect(result.ok).toBe(false);
    expect(result.error.code).toBe(NO_EXISTING_SERVICELINK_ACCOUNT_CODE);
    expect(mockMaybeSingle).toHaveBeenCalledTimes(2);
  });

  it('does not retry when the profile read returns an error', async () => {
    Platform.OS = 'android';
    mockMaybeSingle.mockResolvedValue({ data: null, error: { message: 'db down' } });

    const result = await ensureUserProfileRow(session);

    expect(result.ok).toBe(false);
    expect(result.error.message).toBe('db down');
    expect(mockMaybeSingle).toHaveBeenCalledTimes(1);
  });

  it('sends the session access token on the profile read', async () => {
    Platform.OS = 'android';
    mockMaybeSingle.mockResolvedValue({ data: { user_id: 'user-1' }, error: null });

    await expect(
      ensureUserProfileRow({ access_token: 'jwt-token', user: { id: 'user-1' } }),
    ).resolves.toEqual({ ok: true });

    expect(mockSetHeader).toHaveBeenCalledWith('Authorization', 'Bearer jwt-token');
    expect(mockMaybeSingle).toHaveBeenCalledTimes(1);
  });

  it('accepts a profile row that is already present', async () => {
    Platform.OS = 'android';
    mockMaybeSingle.mockResolvedValue({ data: { user_id: 'user-1' }, error: null });

    await expect(ensureUserProfileRow(session)).resolves.toEqual({ ok: true });
    expect(mockMaybeSingle).toHaveBeenCalledTimes(1);
  });
});
