import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithProviders } from '../../home/__tests__/testUtils';
import { ASSISTANT_CHAT_PROMPTS } from '../constants/assistantCopy';
import { AssistantChatScreen } from '../screens/AssistantChatScreen';

jest.mock('@react-navigation/elements', () => ({
  useHeaderHeight: () => 88,
}));

describe('AssistantChatScreen', () => {
  it('shows the empty ask state and fills the composer from a suggestion', () => {
    renderWithProviders(<AssistantChatScreen />);

    expect(screen.getByText('Ask anything')).toBeTruthy();
    expect(
      screen.getByText('Ask about money, schedule, customers, follow-ups, or your menu.'),
    ).toBeTruthy();
    expect(screen.getByText('Suggestions')).toBeTruthy();
    expect(screen.getByLabelText('Message').props.multiline).toBe(true);
    for (const prompt of ASSISTANT_CHAT_PROMPTS) {
      expect(screen.getByText(prompt)).toBeTruthy();
    }

    fireEvent.press(screen.getByText(ASSISTANT_CHAT_PROMPTS[0]));

    expect(screen.getByLabelText('Message').props.value).toBe(ASSISTANT_CHAT_PROMPTS[0]);
  });
});
