import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithProviders } from '../../home/__tests__/testUtils';
import { ROUTES } from '../../../routes/routes';
import { AssistantScreen } from '../screens/AssistantScreen';

const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  return {
    ...actual,
    useNavigation: () => ({ navigate: mockNavigate }),
  };
});

describe('AssistantScreen', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });
  it('shows what to do first and the ask field', () => {
    renderWithProviders(<AssistantScreen />);

    expect(screen.getByText('Two things need your attention.')).toBeTruthy();
    expect(screen.getByText('3 people')).toBeTruthy();
    expect(screen.getByText("haven't left a review")).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Send a message' })).toBeTruthy();
    expect(screen.getByText('5 customers')).toBeTruthy();
    expect(screen.getByText('last booked 90+ days ago')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Try to rebook' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Ask about your business' })).toBeTruthy();
    expect(screen.queryByText('Your assistant')).toBeNull();
  });

  it('opens the send screen from a suggestion', () => {
    renderWithProviders(<AssistantScreen />);

    fireEvent.press(screen.getByRole('button', { name: 'Send a message' }));

    expect(mockNavigate).toHaveBeenCalledWith(ROUTES.ASSISTANT_ACTION, {
      actionId: 'ask-reviews',
    });
  });

  it('opens chat from the ask button', () => {
    renderWithProviders(<AssistantScreen />);

    fireEvent.press(screen.getByRole('button', { name: 'Ask about your business' }));

    expect(mockNavigate).toHaveBeenCalledWith(ROUTES.ASSISTANT_CHAT);
  });
});
