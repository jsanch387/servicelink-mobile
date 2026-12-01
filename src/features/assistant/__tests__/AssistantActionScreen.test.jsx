import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithProviders } from '../../home/__tests__/testUtils';
import { AssistantActionScreen } from '../screens/AssistantActionScreen';

const mockGoBack = jest.fn();
const mockInfo = jest.fn();
const mockSetOptions = jest.fn();
const mockUseAssistantToday = jest.fn();
let mockRouteParams = { subject: 'review_followup' };

jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  return {
    ...actual,
    useNavigation: () => ({ goBack: mockGoBack, setOptions: mockSetOptions }),
    useRoute: () => ({ params: mockRouteParams }),
  };
});

jest.mock('../../../components/ui/ToastProvider', () => {
  const actual = jest.requireActual('../../../components/ui/ToastProvider');
  return {
    ...actual,
    useToast: () => ({ info: mockInfo, success: jest.fn() }),
  };
});

jest.mock('../hooks/useAssistantToday', () => ({
  useAssistantToday: () => mockUseAssistantToday(),
}));

jest.mock('../hooks/useAssistantMessage', () => ({
  useAssistantMessage: (subject) =>
    subject === 'rebook_checkin'
      ? "Hi, this is Northside Detail. Hope you've been well. We'd love to see you again. You can book here whenever you'd like: https://myservicelink.app/northside"
      : 'Hi, this is Northside Detail. Thank you for trusting us. If you have a moment, a review would mean a lot to us: [review link]',
}));

const reviews = [
  {
    id: 'jane:review_followup',
    customerId: 'jane',
    bookingId: 'booking-1',
    subject: 'review_followup',
    name: 'Jane Doe',
    detail: 'No review yet. It’s been 5 days.',
    body: 'Thanks again for trusting us. [review link]',
    visitDate: 'Nov 4',
  },
  {
    id: 'jordan:review_followup',
    customerId: 'jordan',
    bookingId: null,
    subject: 'review_followup',
    name: 'Jordan Lee',
    detail: 'No review yet. It’s been 8 days.',
    body: 'Thanks again, Jordan. [review link]',
    visitDate: 'Nov 1',
  },
  {
    id: 'sam:review_followup',
    customerId: 'sam',
    bookingId: 'booking-3',
    subject: 'review_followup',
    name: 'Sam Ortiz',
    detail: 'No review yet. It’s been 12 days.',
    body: 'Thanks again, Sam. [review link]',
    visitDate: 'Oct 20',
  },
];

function readyToday(overrides = {}) {
  return {
    reviews,
    checkIns: [
      {
        id: 'marco:rebook_checkin',
        customerId: 'marco',
        bookingId: 'booking-9',
        subject: 'rebook_checkin',
        name: 'Marco Ruiz',
        detail: 'Hasn’t booked in 90 days.',
        body: 'Hey, it’s been a while. https://book.example',
        visitDate: 'Aug 12',
      },
    ],
    isPending: false,
    errorMessage: null,
    ...overrides,
  };
}

describe('AssistantActionScreen', () => {
  beforeEach(() => {
    mockRouteParams = { subject: 'review_followup' };
    mockGoBack.mockClear();
    mockInfo.mockClear();
    mockSetOptions.mockClear();
    mockUseAssistantToday.mockReturnValue(readyToday());
  });

  it('lists the customers who have not left a review and the draft', () => {
    renderWithProviders(<AssistantActionScreen />);

    expect(screen.getByRole('checkbox', { name: 'Jane Doe' })).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: 'Jordan Lee' })).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: 'Sam Ortiz' })).toBeTruthy();
    expect(screen.getByText('Nov 4')).toBeTruthy();
    expect(screen.queryByText('No review yet. It’s been 5 days.')).toBeNull();
    expect(mockSetOptions).toHaveBeenCalledWith({ title: 'Ask for reviews' });
    expect(screen.queryByText("These customers haven't left one yet.")).toBeNull();
    expect(screen.getByText('Message')).toBeTruthy();
    expect(screen.getByText('Sending to')).toBeTruthy();
    expect(screen.getByText(/Hi, this is Northside Detail\./)).toBeTruthy();
    expect(screen.getByText('[review link]')).toBeTruthy();
    expect(screen.queryByLabelText('Message')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Insert review link' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Send 3 texts' })).toBeTruthy();
  });

  it('leaves someone out of the send', () => {
    renderWithProviders(<AssistantActionScreen />);

    fireEvent.press(screen.getByRole('checkbox', { name: 'Jordan Lee' }));

    expect(screen.getByRole('button', { name: 'Send 2 texts' })).toBeTruthy();
    expect(
      screen.getByRole('checkbox', { name: 'Jordan Lee' }).props.accessibilityState.checked,
    ).toBe(false);
  });

  it('does not send when the button is pressed', () => {
    renderWithProviders(<AssistantActionScreen />);

    fireEvent.press(screen.getByRole('button', { name: 'Send 3 texts' }));

    expect(mockInfo).toHaveBeenCalledWith('Sending texts is coming soon.');
    expect(mockGoBack).not.toHaveBeenCalled();
  });

  it('uses the rebook list when opened from try to rebook', () => {
    mockRouteParams = { subject: 'rebook_checkin' };
    renderWithProviders(<AssistantActionScreen />);

    expect(mockSetOptions).toHaveBeenCalledWith({ title: 'Check in' });
    expect(screen.getByRole('checkbox', { name: 'Marco Ruiz' })).toBeTruthy();
    expect(screen.getByText('Aug 12')).toBeTruthy();
    expect(screen.queryByText('Hasn’t booked in 90 days.')).toBeNull();
    expect(screen.queryByRole('checkbox', { name: 'Jane Doe' })).toBeNull();
    expect(screen.getByText(/Hope you've been well/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Send 1 text' })).toBeTruthy();
  });

  it('disables send when nobody is selected', () => {
    renderWithProviders(<AssistantActionScreen />);

    fireEvent.press(screen.getByRole('checkbox', { name: 'Jane Doe' }));
    fireEvent.press(screen.getByRole('checkbox', { name: 'Jordan Lee' }));
    fireEvent.press(screen.getByRole('checkbox', { name: 'Sam Ortiz' }));

    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
  });
});
