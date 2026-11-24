import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithProviders } from '../../home/__tests__/testUtils';
import { AssistantActionScreen } from '../screens/AssistantActionScreen';

const mockGoBack = jest.fn();
const mockSuccess = jest.fn();
const mockSetOptions = jest.fn();

jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  return {
    ...actual,
    useNavigation: () => ({ goBack: mockGoBack, setOptions: mockSetOptions }),
    useRoute: () => ({ params: { actionId: 'ask-reviews' } }),
  };
});

jest.mock('../../../components/ui/ToastProvider', () => {
  const actual = jest.requireActual('../../../components/ui/ToastProvider');
  return {
    ...actual,
    useToast: () => ({ success: mockSuccess }),
  };
});

describe('AssistantActionScreen', () => {
  beforeEach(() => {
    mockGoBack.mockClear();
    mockSuccess.mockClear();
  });

  it('lists everyone the message would reach and the ready message', () => {
    renderWithProviders(<AssistantActionScreen />);

    expect(screen.getByRole('checkbox', { name: 'Maya Chen' })).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: 'Jordan Lee' })).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: 'Sam Ortiz' })).toBeTruthy();
    expect(mockSetOptions).toHaveBeenCalledWith({ title: 'Ask for reviews' });
    expect(screen.queryByText('Ask for reviews')).toBeNull();
    expect(screen.queryByText("These customers haven't left one yet.")).toBeNull();
    expect(screen.getByText('Message')).toBeTruthy();
    expect(screen.getByText('Sending to')).toBeTruthy();
    expect(screen.getByLabelText('Message')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Send 3 texts' })).toBeTruthy();
    expect(screen.queryByText('Edit')).toBeNull();
  });

  it('leaves someone out of the send', () => {
    renderWithProviders(<AssistantActionScreen />);

    fireEvent.press(screen.getByRole('checkbox', { name: 'Jordan Lee' }));

    expect(screen.getByRole('button', { name: 'Send 2 texts' })).toBeTruthy();
    expect(
      screen.getByRole('checkbox', { name: 'Jordan Lee' }).props.accessibilityState.checked,
    ).toBe(false);
  });

  it('confirms the send and returns', () => {
    renderWithProviders(<AssistantActionScreen />);

    fireEvent.press(screen.getByRole('button', { name: 'Send 3 texts' }));

    expect(mockSuccess).toHaveBeenCalledWith('Sent 3 texts.');
    expect(mockGoBack).toHaveBeenCalled();
  });
});
