import { act, renderHook } from '@testing-library/react-native';
import { useAssistantChat } from '../useAssistantChat';

const mockStream = jest.fn();
const mockShowAlert = jest.fn();
let mockSubscription = { hasProAccess: true, isOwnerProfileLoaded: true };

jest.mock('../../../auth', () => ({
  getSession: jest.fn(async () => ({ data: { session: { access_token: 'token-1' } } })),
}));

jest.mock('../../../subscription', () => ({
  useSubscription: () => mockSubscription,
  showWebAccountFeatureAlert: (...args) => mockShowAlert(...args),
}));

jest.mock('../../utils/assistantChatStream', () => {
  const actual = jest.requireActual('../../utils/assistantChatStream');
  return {
    ...actual,
    streamAssistantChat: (...args) => mockStream(...args),
  };
});

describe('useAssistantChat', () => {
  beforeEach(() => {
    mockStream.mockReset();
    mockShowAlert.mockClear();
    mockSubscription = { hasProAccess: true, isOwnerProfileLoaded: true };
  });

  it('accepts the message before the reply stream finishes', async () => {
    /** @type {(value: string) => void} */
    let finishStream = () => {};
    mockStream.mockImplementation(
      () =>
        new Promise((resolve) => {
          finishStream = resolve;
        }),
    );
    const onAccepted = jest.fn();
    const { result } = renderHook(() => useAssistantChat());

    let pending = Promise.resolve(false);
    act(() => {
      pending = result.current.send('How busy is tomorrow?', { onAccepted });
    });

    expect(onAccepted).toHaveBeenCalledTimes(1);
    expect(result.current.busy).toBe(true);
    expect(result.current.messages.map((message) => message.text)).toEqual([
      'How busy is tomorrow?',
    ]);

    await act(async () => {
      await Promise.resolve();
    });
    expect(mockStream).toHaveBeenCalled();

    await act(async () => {
      finishStream('Three bookings.');
      await pending;
    });
    expect(result.current.busy).toBe(false);
  });

  it('does not accept a message when Ask needs Pro', async () => {
    mockSubscription = { hasProAccess: false, isOwnerProfileLoaded: true };
    const onAccepted = jest.fn();
    const { result } = renderHook(() => useAssistantChat());

    let started = true;
    await act(async () => {
      started = await result.current.send('Hello', { onAccepted });
    });

    expect(started).toBe(false);
    expect(onAccepted).not.toHaveBeenCalled();
    expect(result.current.messages).toEqual([]);
    expect(mockShowAlert).toHaveBeenCalled();
    expect(mockStream).not.toHaveBeenCalled();
  });
});
