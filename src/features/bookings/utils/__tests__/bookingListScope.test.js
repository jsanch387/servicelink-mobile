import {
  bookingListScopeKey,
  canRunAssignedBooking,
  resolveBookingListScope,
} from '../bookingListScope';

describe('resolveBookingListScope', () => {
  it('limits a member to jobs assigned to them', () => {
    expect(
      resolveBookingListScope({
        canReadAllBookings: false,
        assignedToMe: false,
        userId: 'member-1',
      }),
    ).toEqual({ assignedUserId: 'member-1', includeUnassigned: false });
  });

  it('ignores Assigned to me when the login cannot see the whole board', () => {
    expect(
      resolveBookingListScope({
        canReadAllBookings: false,
        assignedToMe: true,
        userId: 'member-1',
      }),
    ).toEqual({ assignedUserId: 'member-1', includeUnassigned: false });
  });

  it('shows the whole board for coordinator, manager, and owner', () => {
    expect(
      resolveBookingListScope({
        canReadAllBookings: true,
        assignedToMe: false,
        userId: 'owner-1',
      }),
    ).toEqual({ assignedUserId: null, includeUnassigned: false });
  });

  it('limits the whole board to this login when Assigned to me is on', () => {
    expect(
      resolveBookingListScope({
        canReadAllBookings: true,
        assignedToMe: true,
        userId: 'coord-1',
      }),
    ).toEqual({ assignedUserId: 'coord-1', includeUnassigned: false });
    expect(bookingListScopeKey({ assignedUserId: 'coord-1' })).toBe('mine:coord-1');
    expect(bookingListScopeKey({ assignedUserId: null })).toBe('all');
  });
});

describe('canRunAssignedBooking', () => {
  it('lets a member run only their assigned job', () => {
    expect(
      canRunAssignedBooking({
        canRunBookings: true,
        canReadAllBookings: false,
        userId: 'member-1',
        assignedUserId: 'member-1',
      }),
    ).toBe(true);
    expect(
      canRunAssignedBooking({
        canRunBookings: true,
        canReadAllBookings: false,
        userId: 'member-1',
        assignedUserId: null,
      }),
    ).toBe(false);
    expect(
      canRunAssignedBooking({
        canRunBookings: true,
        canReadAllBookings: false,
        userId: 'member-1',
        assignedUserId: 'other-1',
      }),
    ).toBe(false);
  });

  it('lets a whole-board login run any open job', () => {
    expect(
      canRunAssignedBooking({
        canRunBookings: true,
        canReadAllBookings: true,
        userId: 'coord-1',
        assignedUserId: 'member-1',
      }),
    ).toBe(true);
  });
});
