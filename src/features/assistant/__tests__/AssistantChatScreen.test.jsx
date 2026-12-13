import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderWithProviders } from '../../home/__tests__/testUtils';
import { ASSISTANT_CHAT_PROMPTS } from '../constants/assistantCopy';
import { useAssistantChatUsage } from '../hooks/useAssistantChatUsage';
import { AssistantChatScreen } from '../screens/AssistantChatScreen';

const mockSend = jest.fn((_text, options) => {
  options?.onAccepted?.();
  return Promise.resolve(true);
});
const mockRefetchUsage = jest.fn(() => Promise.resolve());
const mockSpendQuestion = jest.fn();

jest.mock('@react-navigation/elements', () => ({
  useHeaderHeight: () => 88,
}));

jest.mock('../hooks/useAssistantChat', () => ({
  useAssistantChat: () => ({
    messages: [],
    startedAt: null,
    busy: false,
    errorMessage: '',
    limitReached: false,
    send: (...args) => mockSend(...args),
  }),
}));

jest.mock('../hooks/useAssistantChatUsage', () => ({
  useAssistantChatUsage: jest.fn(),
}));

const questionsLeft = {
  yearMonth: '2026-12',
  used: 12,
  limit: 30,
  remaining: 18,
};

describe('AssistantChatScreen', () => {
  beforeEach(() => {
    mockSend.mockReset();
    mockSend.mockImplementation((_text, options) => {
      options?.onAccepted?.();
      return Promise.resolve(true);
    });
    mockRefetchUsage.mockClear();
    mockSpendQuestion.mockClear();
    useAssistantChatUsage.mockReturnValue({
      chat: questionsLeft,
      refetch: (...args) => mockRefetchUsage(...args),
      spendQuestion: (...args) => mockSpendQuestion(...args),
    });
  });

  it('shows the empty ask state and sends a suggestion', async () => {
    renderWithProviders(<AssistantChatScreen />);

    expect(screen.getByText('Ask anything')).toBeTruthy();
    expect(
      screen.getByText('Ask about money, schedule, customers, follow-ups, or your menu.'),
    ).toBeTruthy();
    expect(screen.getByText('Suggestions')).toBeTruthy();
    expect(screen.getByText('18 questions left this month')).toBeTruthy();
    expect(screen.getByLabelText('Message').props.editable).toBe(true);
    for (const prompt of ASSISTANT_CHAT_PROMPTS) {
      expect(screen.getByText(prompt)).toBeTruthy();
    }

    fireEvent.press(screen.getByText(ASSISTANT_CHAT_PROMPTS[0]));

    expect(mockSend).toHaveBeenCalledWith(
      ASSISTANT_CHAT_PROMPTS[0],
      expect.objectContaining({ onAccepted: expect.any(Function) }),
    );
    expect(mockSpendQuestion).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(mockRefetchUsage).toHaveBeenCalled();
    });
  });

  it('clears the composer and spends a question before the reply finishes', async () => {
    /** @type {(value: boolean) => void} */
    let finishSend = () => {};
    mockSend.mockImplementation((_text, options) => {
      options?.onAccepted?.();
      return new Promise((resolve) => {
        finishSend = resolve;
      });
    });

    renderWithProviders(<AssistantChatScreen />);
    fireEvent.changeText(screen.getByLabelText('Message'), 'What should I charge?');
    fireEvent.press(screen.getByLabelText('Send'));

    expect(screen.getByLabelText('Message').props.value).toBe('');
    expect(mockSpendQuestion).toHaveBeenCalledTimes(1);
    expect(mockRefetchUsage).not.toHaveBeenCalled();

    finishSend(true);
    await waitFor(() => {
      expect(mockRefetchUsage).toHaveBeenCalled();
    });
  });

  it('leaves the draft when the send is rejected', async () => {
    mockSend.mockResolvedValue(false);

    renderWithProviders(<AssistantChatScreen />);
    fireEvent.changeText(screen.getByLabelText('Message'), 'What should I charge?');
    fireEvent.press(screen.getByLabelText('Send'));

    await waitFor(() => {
      expect(mockSend).toHaveBeenCalled();
    });
    expect(screen.getByLabelText('Message').props.value).toBe('What should I charge?');
    expect(mockSpendQuestion).not.toHaveBeenCalled();
    expect(mockRefetchUsage).not.toHaveBeenCalled();
  });

  it('keeps the field inactive when no questions are left', () => {
    useAssistantChatUsage.mockReturnValue({
      chat: { yearMonth: '2026-12', used: 30, limit: 30, remaining: 0 },
      refetch: mockRefetchUsage,
      spendQuestion: mockSpendQuestion,
    });

    renderWithProviders(<AssistantChatScreen />);

    expect(screen.getByText('No questions left this month')).toBeTruthy();
    expect(screen.getByLabelText('Message').props.editable).toBe(false);

    fireEvent.press(screen.getByText(ASSISTANT_CHAT_PROMPTS[0]));

    expect(mockSend).not.toHaveBeenCalled();
  });
});
