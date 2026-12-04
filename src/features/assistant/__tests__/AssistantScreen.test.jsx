import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithProviders } from '../../home/__tests__/testUtils';
import { ROUTES } from '../../../routes/routes';
import { AssistantScreen } from '../screens/AssistantScreen';

const mockNavigate = jest.fn();
const mockUseAssistantToday = jest.fn();

jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  return {
    ...actual,
    useNavigation: () => ({ navigate: mockNavigate }),
  };
});

jest.mock('../hooks/useAssistantToday', () => ({
  useAssistantToday: () => mockUseAssistantToday(),
}));

jest.mock('../hooks/useAssistantWelcome', () => ({
  useAssistantWelcome: () => ({ visible: false, dismiss: jest.fn() }),
}));

function readyToday(overrides = {}) {
  return {
    intro: 'Two things need your attention.',
    actions: [
      {
        id: 'ask-reviews',
        icon: 'star-outline',
        headline: '3 customers',
        detail: "haven't left a review",
        action: 'Send a message',
      },
      {
        id: 'rebook',
        icon: 'calendar-outline',
        headline: '5 customers',
        detail: 'last booked 90+ days ago',
        action: 'Try to rebook',
      },
    ],
    isPending: false,
    isRefreshing: false,
    errorMessage: null,
    usage: { sent: 4, limit: 30, remaining: 26 },
    refetch: jest.fn(),
    ...overrides,
  };
}

describe('AssistantScreen', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockUseAssistantToday.mockReturnValue(readyToday());
  });

  it('shows a skeleton while the summaries are loading', () => {
    mockUseAssistantToday.mockReturnValue(
      readyToday({
        intro: '',
        actions: [],
        isPending: true,
      }),
    );

    renderWithProviders(<AssistantScreen />);

    expect(screen.getByLabelText('Loading assistant')).toBeTruthy();
    expect(screen.queryByText('3 customers')).toBeNull();
    expect(screen.getByRole('button', { name: 'Ask about your business' })).toBeTruthy();
  });

  it('shows the server summaries and the ask field', () => {
    renderWithProviders(<AssistantScreen />);

    expect(screen.getByText('Two things need your attention.')).toBeTruthy();
    expect(screen.getByText('3 customers')).toBeTruthy();
    expect(screen.getByText("haven't left a review")).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Send a message' })).toBeTruthy();
    expect(screen.getByText('5 customers')).toBeTruthy();
    expect(screen.getByText('last booked 90+ days ago')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Try to rebook' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Ask about your business' })).toBeTruthy();
    expect(screen.queryByText('26 texts left this month')).toBeNull();
    expect(screen.queryByText('Nothing needs your attention.')).toBeNull();
  });

  it('opens the send screen from a suggestion', () => {
    renderWithProviders(<AssistantScreen />);

    fireEvent.press(screen.getByRole('button', { name: 'Send a message' }));

    expect(mockNavigate).toHaveBeenCalledWith(ROUTES.ASSISTANT_ACTION, {
      subject: 'review_followup',
    });
  });

  it('opens chat from the ask button', () => {
    renderWithProviders(<AssistantScreen />);

    fireEvent.press(screen.getByRole('button', { name: 'Ask about your business' }));

    expect(mockNavigate).toHaveBeenCalledWith(ROUTES.ASSISTANT_CHAT);
  });

  it('shows an empty day without cards when nobody is due', () => {
    mockUseAssistantToday.mockReturnValue(
      readyToday({
        intro: 'Nothing needs your attention.',
        actions: [],
      }),
    );

    renderWithProviders(<AssistantScreen />);

    expect(screen.getByText('Nothing needs your attention.')).toBeTruthy();
    expect(screen.getByText('Reviews and check-ins will show up here.')).toBeTruthy();
    expect(screen.queryByText('26 texts left this month')).toBeNull();
    expect(screen.queryByText('Send a message')).toBeNull();
    expect(screen.queryByText('Try to rebook')).toBeNull();
  });

  it('shows the load error and hides the sample counts', () => {
    mockUseAssistantToday.mockReturnValue(
      readyToday({
        intro: '',
        actions: [],
        errorMessage: 'Could not load your assistant.',
      }),
    );

    renderWithProviders(<AssistantScreen />);

    expect(screen.getByText('Could not load your assistant.')).toBeTruthy();
    expect(screen.queryByText('3 customers')).toBeNull();
  });
});
