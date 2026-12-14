import { fireEvent, screen } from '@testing-library/react-native';
import { BookingsScreen } from '../screens/BookingsScreen';
import { useBookingsList } from '../hooks/useBookingsList';
import {
  BOOKINGS_FILTER_CANCELLED,
  BOOKINGS_FILTER_PAST,
  BOOKINGS_FILTER_UPCOMING,
} from '../constants';
import { renderWithProviders } from '../../home/__tests__/testUtils';

const mockNavigate = jest.fn();
const mockRoster = { hasActiveHire: false, isLoading: false };

jest.mock('../assignee/hooks/useBookingAssignees', () => ({
  useBookingAssignees: () => mockRoster,
}));

jest.mock('@react-navigation/bottom-tabs', () => ({
  useBottomTabBarHeight: () => 0,
}));

jest.mock('@react-navigation/native', () => {
  const R = require('react');
  return {
    useFocusEffect: (cb) => {
      R.useEffect(() => cb(), []);
    },
    useNavigation: () => ({ navigate: mockNavigate }),
  };
});

jest.mock('../hooks/useBookingsList', () => ({
  useBookingsList: jest.fn(),
}));

jest.mock('../hooks/useBookingsPlannerDay', () => ({
  useBookingsPlannerDay: jest.fn(() => ({
    business: { id: 'b1' },
    businessError: null,
    dayError: null,
    bookings: [],
    isLoading: false,
    isDayPending: false,
    isFetching: false,
    refetch: jest.fn().mockResolvedValue(undefined),
  })),
}));

jest.mock('../hooks/useBookingsCalendarCounts', () => ({
  useBookingsCalendarCounts: jest.fn(() => ({
    business: { id: 'b1' },
    businessError: null,
    countsError: null,
    bookingCountByDateKey: {},
    isLoading: false,
    isFetching: false,
    refetch: jest.fn().mockResolvedValue(undefined),
  })),
}));

jest.mock('../../subscription', () => ({
  useSubscription: jest.fn(() => ({
    hasProAccess: true,
    isOwnerProfileLoaded: true,
  })),
}));

jest.mock('../../shop', () => ({
  useShopAccess: jest.fn(() => ({
    canSeeOffice: true,
    canSeeOwnerHome: true,
    isMember: false,
  })),
}));

jest.mock('../hooks/useBookingsFreeTierUsage', () => ({
  useBookingsFreeTierUsage: jest.fn(() => ({
    used: 2,
    limit: 5,
    isLoading: false,
    isError: false,
  })),
}));

const { useSubscription } = require('../../subscription');
const { useShopAccess } = require('../../shop');
const { useBookingsFreeTierUsage } = require('../hooks/useBookingsFreeTierUsage');

const mockUseBookingsList = useBookingsList;

function baseList(overrides = {}) {
  return {
    business: { id: 'b1' },
    businessError: null,
    listError: null,
    bookings: [],
    listFilter: BOOKINGS_FILTER_UPCOMING,
    setListFilter: jest.fn(),
    isPendingBusiness: false,
    isPendingList: false,
    isLoading: false,
    isFetching: false,
    isFetchingNextPage: false,
    hasNextPage: false,
    loadMoreLabel: '',
    loadMore: jest.fn(),
    loadMorePresentation: 'button',
    refetch: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

function openListView() {
  fireEvent.press(screen.getByLabelText('List view'));
}

describe('BookingsScreen list empty states', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseBookingsList.mockReturnValue(baseList());
    mockRoster.hasActiveHire = false;
    useShopAccess.mockReturnValue({
      canSeeOffice: true,
      canSeeOwnerHome: true,
      isMember: false,
    });
    useSubscription.mockReturnValue({
      hasProAccess: true,
      isOwnerProfileLoaded: true,
    });
    useBookingsFreeTierUsage.mockReturnValue({
      used: 2,
      limit: 5,
      isLoading: false,
      isError: false,
    });
  });

  it('does not show the free plan usage strip for Pro users', () => {
    renderWithProviders(<BookingsScreen />);
    expect(screen.queryByLabelText(/Free plan:/i)).toBeNull();
  });

  it('shows upcoming empty copy when there are no upcoming bookings', () => {
    renderWithProviders(<BookingsScreen />);
    openListView();
    expect(screen.getByText('Nothing upcoming')).toBeTruthy();
  });

  it('shows past empty copy on the Past tab when history is exhausted', () => {
    mockUseBookingsList.mockReturnValue(
      baseList({ listFilter: BOOKINGS_FILTER_PAST, hasNextPage: false }),
    );
    renderWithProviders(<BookingsScreen />);
    openListView();
    expect(screen.getByText('No past appointments')).toBeTruthy();
  });

  it('shows load earlier CTA on Past when more months remain and list is empty', () => {
    mockUseBookingsList.mockReturnValue(
      baseList({
        listFilter: BOOKINGS_FILTER_PAST,
        hasNextPage: true,
        loadMoreLabel: 'Load July 2026',
        loadMorePresentation: 'link',
      }),
    );
    renderWithProviders(<BookingsScreen />);
    openListView();
    expect(screen.queryByText('No past appointments')).toBeNull();
    expect(screen.getByText('Load July 2026')).toBeTruthy();
  });

  it('shows canceled empty copy on the Canceled tab', () => {
    mockUseBookingsList.mockReturnValue(baseList({ listFilter: BOOKINGS_FILTER_CANCELLED }));
    renderWithProviders(<BookingsScreen />);
    openListView();
    expect(screen.getByText('No canceled appointments')).toBeTruthy();
  });

  it('shows no-business empty copy when there is no business profile', () => {
    mockUseBookingsList.mockReturnValue(
      baseList({
        business: null,
        listError: null,
        businessError: null,
      }),
    );
    renderWithProviders(<BookingsScreen />);
    openListView();
    expect(screen.getByText('No business profile')).toBeTruthy();
  });

  it('shows free plan booking usage when the owner is not on Pro', () => {
    useSubscription.mockReturnValue({
      hasProAccess: false,
      isOwnerProfileLoaded: true,
    });
    useBookingsFreeTierUsage.mockReturnValue({
      used: 2,
      limit: 5,
      isLoading: false,
      isError: false,
    });
    renderWithProviders(<BookingsScreen />);
    expect(screen.getByLabelText('Free bookings used: 2 of 5.')).toBeTruthy();
    expect(screen.queryByLabelText('Upgrade')).toBeNull();
  });

  it('hides free plan booking usage for team members', () => {
    useShopAccess.mockReturnValue({
      canSeeOffice: false,
      canSeeOwnerHome: false,
      isMember: true,
    });
    useSubscription.mockReturnValue({
      hasProAccess: false,
      isOwnerProfileLoaded: true,
    });
    useBookingsFreeTierUsage.mockReturnValue({
      used: 2,
      limit: 5,
      isLoading: false,
      isError: false,
    });
    renderWithProviders(<BookingsScreen />);
    expect(screen.queryByLabelText('Free bookings used: 2 of 5.')).toBeNull();
  });

  it('prefers business_profiles.free_bookings_count for the usage strip when set', () => {
    useSubscription.mockReturnValue({
      hasProAccess: false,
      isOwnerProfileLoaded: true,
    });
    mockUseBookingsList.mockReturnValue(
      baseList({
        business: { id: 'b1', free_bookings_count: 5 },
      }),
    );
    useBookingsFreeTierUsage.mockReturnValue({
      used: 0,
      limit: 5,
      isLoading: false,
      isError: false,
    });
    renderWithProviders(<BookingsScreen />);
    expect(screen.getByLabelText('Free bookings used: 5 of 5.')).toBeTruthy();
  });

  it('shows profile booking count when head-count query errors but free_bookings_count exists', () => {
    useSubscription.mockReturnValue({
      hasProAccess: false,
      isOwnerProfileLoaded: true,
    });
    mockUseBookingsList.mockReturnValue(
      baseList({
        business: { id: 'b1', free_bookings_count: 4 },
      }),
    );
    useBookingsFreeTierUsage.mockReturnValue({
      used: undefined,
      limit: 5,
      isLoading: false,
      isError: true,
    });
    renderWithProviders(<BookingsScreen />);
    expect(screen.getByLabelText('Free bookings used: 4 of 5.')).toBeTruthy();
  });

  it('requests Past filter when the Past tab is pressed', () => {
    const setListFilter = jest.fn();
    mockUseBookingsList.mockReturnValue(baseList({ setListFilter }));
    renderWithProviders(<BookingsScreen />);
    openListView();
    fireEvent.press(screen.getByLabelText('Past appointments'));
    expect(setListFilter).toHaveBeenCalledWith(BOOKINGS_FILTER_PAST);
  });

  it('opens list view by default', () => {
    renderWithProviders(<BookingsScreen />);
    expect(screen.getByLabelText('Upcoming appointments')).toBeTruthy();
    expect(screen.queryByLabelText('Day calendar view')).toBeNull();
  });

  it('hides Assigned to me when the login cannot see the whole board', () => {
    useShopAccess.mockReturnValue({
      canReadAllBookings: false,
      canSeeOwnerHome: false,
    });
    mockRoster.hasActiveHire = true;
    renderWithProviders(<BookingsScreen />);
    expect(screen.queryByLabelText('Assigned to me')).toBeNull();
  });

  it('shows Assigned to me for a whole-board login when the shop has a hire', () => {
    useShopAccess.mockReturnValue({
      canReadAllBookings: true,
      canSeeOwnerHome: true,
    });
    mockRoster.hasActiveHire = true;
    renderWithProviders(<BookingsScreen />);
    expect(screen.getByLabelText('Assigned to me')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Assigned to me'));
    expect(mockUseBookingsList).toHaveBeenCalledWith(
      expect.objectContaining({ assignedToMe: true }),
    );
  });

  it('hides Assigned to me on a shop with no hire', () => {
    useShopAccess.mockReturnValue({
      canReadAllBookings: true,
      canSeeOwnerHome: true,
    });
    mockRoster.hasActiveHire = false;
    renderWithProviders(<BookingsScreen />);
    expect(screen.queryByLabelText('Assigned to me')).toBeNull();
  });

  it('shows calendar tabs after switching to calendar view', () => {
    renderWithProviders(<BookingsScreen />);
    fireEvent.press(screen.getByLabelText('Calendar view'));
    expect(screen.getByLabelText('Day calendar view')).toBeTruthy();
    expect(screen.getByLabelText('Week calendar view')).toBeTruthy();
    expect(screen.getByLabelText('Month calendar view')).toBeTruthy();
  });
});
