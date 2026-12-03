import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderWithProviders } from '../../home/__tests__/testUtils';
import { ASSISTANT_SEND_PRO_MESSAGE, ASSISTANT_SEND_PRO_TITLE } from '../constants/assistantCopy';
import { AssistantActionScreen } from '../screens/AssistantActionScreen';

const mockGoBack = jest.fn();
const mockInfo = jest.fn();
const mockSuccess = jest.fn();
const mockError = jest.fn();
const mockSetOptions = jest.fn();
const mockUseAssistantToday = jest.fn();
const mockSend = jest.fn();
const mockPro = jest.fn();
const mockRefetch = jest.fn(async () => {});
let mockRouteParams = { subject: 'review_followup' };
let mockSubscription = { hasProAccess: true, isOwnerProfileLoaded: true };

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
    useToast: () => ({ info: mockInfo, success: mockSuccess, error: mockError }),
  };
});

jest.mock('../../auth', () => ({
  getSession: () => Promise.resolve({ data: { session: { access_token: 'token-1' } } }),
}));

jest.mock('../../subscription', () => ({
  useSubscription: () => mockSubscription,
  showWebAccountFeatureAlert: (...args) => mockPro(...args),
}));

jest.mock('../api/sendAssistantTexts', () => ({
  sendAssistantTexts: (...args) => mockSend(...args),
}));

jest.mock('../hooks/useAssistantToday', () => ({
  useAssistantToday: () => mockUseAssistantToday(),
}));

const REVIEW_BODY =
  'Hi, this is Northside Detail. Thank you for trusting us. If you have a moment, a review would mean a lot to us: [review link]';

const reviews = [
  {
    id: 'jane:review_followup',
    customerId: 'jane',
    bookingId: 'booking-1',
    subject: 'review_followup',
    name: 'Jane Doe',
    detail: 'No review yet. It’s been 5 days.',
    body: REVIEW_BODY,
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
        body: "Hi, this is Northside Detail. Hope you've been well. We'd love to see you again. You can book here whenever you'd like: https://myservicelink.app/northside",
        visitDate: 'Aug 12',
      },
    ],
    isPending: false,
    errorMessage: null,
    usage: { sent: 3, limit: 30, remaining: 27 },
    refetch: mockRefetch,
    ...overrides,
  };
}

describe('AssistantActionScreen', () => {
  beforeEach(() => {
    mockRouteParams = { subject: 'review_followup' };
    mockGoBack.mockClear();
    mockInfo.mockClear();
    mockSuccess.mockClear();
    mockError.mockClear();
    mockSetOptions.mockClear();
    mockSend.mockReset();
    mockSend.mockResolvedValue({
      ok: true,
      recorded: 3,
      usage: { sent: 6, limit: 30, remaining: 24 },
      results: [
        { customerId: 'jane', ok: true },
        { customerId: 'jordan', ok: true },
        { customerId: 'sam', ok: true },
      ],
    });
    mockPro.mockClear();
    mockRefetch.mockClear();
    mockSubscription = { hasProAccess: true, isOwnerProfileLoaded: true };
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
    expect(screen.getByText(/Thank you for trusting us/)).toBeTruthy();
    expect(screen.getByText('[review link]')).toBeTruthy();
    expect(screen.queryByLabelText('Message')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Insert review link' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Send 3 texts' })).toBeTruthy();
    expect(screen.getByText('27 texts left this month')).toBeTruthy();
  });

  it('leaves someone out of the send', () => {
    renderWithProviders(<AssistantActionScreen />);

    fireEvent.press(screen.getByRole('checkbox', { name: 'Jordan Lee' }));

    expect(screen.getByRole('button', { name: 'Send 2 texts' })).toBeTruthy();
    expect(
      screen.getByRole('checkbox', { name: 'Jordan Lee' }).props.accessibilityState.checked,
    ).toBe(false);
  });

  it('sends the checked customers and the message on screen', async () => {
    renderWithProviders(<AssistantActionScreen />);

    mockSend.mockResolvedValue({
      ok: true,
      recorded: 2,
      usage: { sent: 5, limit: 30, remaining: 25 },
      results: [
        { customerId: 'jane', ok: true },
        { customerId: 'sam', ok: true },
      ],
    });
    fireEvent.press(screen.getByRole('checkbox', { name: 'Jordan Lee' }));
    fireEvent.press(screen.getByRole('button', { name: 'Send 2 texts' }));

    await waitFor(() => expect(mockSend).toHaveBeenCalledTimes(1));
    expect(mockSend).toHaveBeenCalledWith({
      accessToken: 'token-1',
      items: [
        {
          customerId: 'jane',
          bookingId: 'booking-1',
          subject: 'review_followup',
          body: REVIEW_BODY,
        },
        {
          customerId: 'sam',
          bookingId: 'booking-3',
          subject: 'review_followup',
          body: 'Thanks again, Sam. [review link]',
        },
      ],
    });
    expect(mockSuccess).toHaveBeenCalledWith(
      'Sent 2 texts. Others are still here if you want another batch.',
    );
    expect(mockRefetch).toHaveBeenCalled();
    expect(mockGoBack).not.toHaveBeenCalled();
  });

  it('checks the first batch when more people are due than the monthly remaining', () => {
    mockUseAssistantToday.mockReturnValue(
      readyToday({ usage: { sent: 29, limit: 30, remaining: 1 } }),
    );
    renderWithProviders(<AssistantActionScreen />);

    expect(screen.getByRole('button', { name: 'Send 1 text' })).toBeTruthy();
    expect(
      screen.getByRole('checkbox', { name: 'Jane Doe' }).props.accessibilityState.checked,
    ).toBe(true);
    fireEvent.press(screen.getByRole('checkbox', { name: 'Jordan Lee' }));
    expect(
      screen.getByRole('checkbox', { name: 'Jordan Lee' }).props.accessibilityState.checked,
    ).toBe(false);
    expect(mockInfo).toHaveBeenCalledWith('Send up to 10 texts at a time.');
  });

  it('asks the owner to upgrade instead of sending', () => {
    mockSubscription = { hasProAccess: false, isOwnerProfileLoaded: true };
    renderWithProviders(<AssistantActionScreen />);

    fireEvent.press(screen.getByRole('button', { name: 'Send 3 texts' }));

    expect(mockPro).toHaveBeenCalledWith({
      title: ASSISTANT_SEND_PRO_TITLE,
      message: ASSISTANT_SEND_PRO_MESSAGE,
    });
    expect(mockSend).not.toHaveBeenCalled();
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
