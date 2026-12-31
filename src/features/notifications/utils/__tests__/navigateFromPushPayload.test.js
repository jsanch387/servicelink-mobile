import { ROUTES } from '../../../../routes/routes';
import { navigateFromPushPayload } from '../navigateFromPushPayload';

describe('navigateFromPushPayload', () => {
  it('maps snake_case keys to booking details', () => {
    const navigation = { navigate: jest.fn() };
    navigateFromPushPayload(navigation, {
      reference_type: 'booking',
      reference_id: 'push-bid-1',
    });
    expect(navigation.navigate).toHaveBeenCalledWith(ROUTES.MAIN_APP, {
      screen: ROUTES.BOOKINGS,
      params: {
        state: {
          routes: [
            { name: ROUTES.BOOKINGS_LIST },
            { name: ROUTES.BOOKING_DETAILS, params: { bookingId: 'push-bid-1' } },
          ],
          index: 1,
        },
      },
    });
  });

  it('opens the booking from reference fields when the title is a request', () => {
    const navigation = { navigate: jest.fn() };
    navigateFromPushPayload(navigation, {
      title: 'New appointment request',
      body: 'From James',
      reference_type: 'booking',
      referenceType: 'booking',
      reference_id: 'request-bid-1',
      referenceId: 'request-bid-1',
    });
    expect(navigation.navigate).toHaveBeenCalledWith(ROUTES.MAIN_APP, {
      screen: ROUTES.BOOKINGS,
      params: {
        state: {
          routes: [
            { name: ROUTES.BOOKINGS_LIST },
            { name: ROUTES.BOOKING_DETAILS, params: { bookingId: 'request-bid-1' } },
          ],
          index: 1,
        },
      },
    });
  });

  it('maps camelCase keys', () => {
    const navigation = { navigate: jest.fn() };
    navigateFromPushPayload(navigation, {
      referenceType: 'quote',
      referenceId: 'q-99',
    });
    expect(navigation.navigate).toHaveBeenCalledWith(ROUTES.MAIN_APP, {
      screen: ROUTES.MORE,
      params: {
        state: {
          routes: [
            { name: ROUTES.MORE_HOME },
            { name: ROUTES.QUOTE_DETAIL, params: { quoteId: 'q-99' } },
          ],
          index: 1,
        },
      },
    });
  });

  it('maps subscriber push to subscriber detail', () => {
    const navigation = { navigate: jest.fn() };
    navigateFromPushPayload(navigation, {
      reference_type: 'subscriber',
      reference_id: 'mem-push-1',
    });
    expect(navigation.navigate).toHaveBeenCalledWith(ROUTES.MAIN_APP, {
      screen: ROUTES.MORE,
      params: {
        state: {
          routes: [
            { name: ROUTES.MORE_HOME },
            { name: ROUTES.SUBSCRIPTION_DETAIL, params: { subscriptionId: 'mem-push-1' } },
          ],
          index: 1,
        },
      },
    });
  });

  it('maps review_settings push to Reviews Settings tab', () => {
    const navigation = { navigate: jest.fn() };
    navigateFromPushPayload(navigation, {
      reference_type: 'screen',
      reference_id: 'review_settings',
    });
    expect(navigation.navigate).toHaveBeenCalledWith(ROUTES.MAIN_APP, {
      screen: ROUTES.MORE,
      params: {
        state: {
          routes: [
            { name: ROUTES.MORE_HOME },
            { name: ROUTES.REVIEWS, params: { screenTab: 'settings' } },
          ],
          index: 1,
        },
      },
    });
  });

  it('maps notification_settings push to Notification settings', () => {
    const navigation = { navigate: jest.fn() };
    navigateFromPushPayload(navigation, {
      reference_type: 'screen',
      reference_id: 'notification_settings',
    });
    expect(navigation.navigate).toHaveBeenCalledWith(ROUTES.MAIN_APP, {
      screen: ROUTES.MORE,
      params: {
        state: {
          routes: [{ name: ROUTES.MORE_HOME }, { name: ROUTES.NOTIFICATIONS }],
          index: 1,
        },
      },
    });
  });

  it('maps review push to Reviews screen', () => {
    const navigation = { navigate: jest.fn() };
    navigateFromPushPayload(navigation, {
      reference_type: 'review',
      reference_id: 'rev-42',
    });
    expect(navigation.navigate).toHaveBeenCalledWith(ROUTES.MAIN_APP, {
      screen: ROUTES.MORE,
      params: {
        state: {
          routes: [{ name: ROUTES.MORE_HOME }, { name: ROUTES.REVIEWS }],
          index: 1,
        },
      },
    });
  });

  it('maps an invoice-paid push to the bill, with the list under it', () => {
    const navigation = { navigate: jest.fn() };
    navigateFromPushPayload(navigation, {
      reference_type: 'invoice',
      reference_id: 'inv-paid-1',
    });
    expect(navigation.navigate).toHaveBeenCalledWith(ROUTES.MAIN_APP, {
      screen: ROUTES.MORE,
      params: {
        state: {
          routes: [
            { name: ROUTES.MORE_HOME },
            { name: ROUTES.INVOICES },
            { name: ROUTES.INVOICE_DETAIL, params: { invoiceId: 'inv-paid-1' } },
          ],
          index: 2,
        },
      },
    });
  });

  it('maps camelCase invoice keys the same way', () => {
    const navigation = { navigate: jest.fn() };
    navigateFromPushPayload(navigation, {
      referenceType: 'invoice',
      referenceId: 'inv-paid-2',
    });
    expect(navigation.navigate).toHaveBeenCalledWith(ROUTES.MAIN_APP, {
      screen: ROUTES.MORE,
      params: {
        state: {
          routes: [
            { name: ROUTES.MORE_HOME },
            { name: ROUTES.INVOICES },
            { name: ROUTES.INVOICE_DETAIL, params: { invoiceId: 'inv-paid-2' } },
          ],
          index: 2,
        },
      },
    });
  });

  it('no-ops when data is null or undefined', () => {
    const navigation = { navigate: jest.fn() };
    navigateFromPushPayload(navigation, null);
    navigateFromPushPayload(navigation, undefined);
    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it('no-ops when payload has no routing keys', () => {
    const navigation = { navigate: jest.fn() };
    navigateFromPushPayload(navigation, {});
    expect(navigation.navigate).not.toHaveBeenCalled();
  });
});
