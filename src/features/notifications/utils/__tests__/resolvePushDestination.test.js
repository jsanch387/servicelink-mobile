import { ROUTES } from '../../../../routes/routes';
import {
  BOOKING_LINK_ANNOUNCEMENT_CONTACT_PARAMS,
  BOOKING_LINK_ANNOUNCEMENT_EDIT_PARAMS,
  BOOKING_LINK_ROUTE_PARAMS,
} from '../../../bookingLink/constants/bookingLinkRouteParams';
import { BOOKING_LINK_EDIT_TAB_DETAILS } from '../../../bookingLink/edit/constants/bookingLinkEditTabs';
import { REVIEWS_ANNOUNCEMENT_SETTINGS_PARAMS } from '../../../reviews/constants/reviewsRouteParams';
import { resolvePushDestination } from '../resolvePushDestination';

describe('resolvePushDestination', () => {
  it('maps screen slugs for broadcast pushes', () => {
    expect(resolvePushDestination({ referenceType: 'screen', referenceId: 'home' })).toEqual({
      kind: 'main_app_tab',
      tab: ROUTES.HOME,
    });
    expect(resolvePushDestination({ referenceType: 'screen', referenceId: 'payments' })).toEqual({
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.MORE_PAYMENTS,
    });
    expect(resolvePushDestination({ referenceType: 'screen', referenceId: 'maintenance' })).toEqual(
      {
        kind: 'main_app_tab',
        tab: ROUTES.MORE,
        stackScreen: ROUTES.MAINTENANCE,
      },
    );
  });

  it('treats announcement as an alias for screen', () => {
    expect(
      resolvePushDestination({ referenceType: 'announcement', referenceId: 'quotes' }),
    ).toEqual({
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.QUOTES,
    });
  });

  it('opens booking link edit for booking_link slug (feature broadcasts)', () => {
    expect(
      resolvePushDestination({ referenceType: 'screen', referenceId: 'booking_link' }),
    ).toEqual({
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.BOOKING_LINK,
      stackParams: BOOKING_LINK_ANNOUNCEMENT_EDIT_PARAMS,
    });
  });

  it('opens booking link contact tab for booking_link_contact slug', () => {
    expect(
      resolvePushDestination({ referenceType: 'screen', referenceId: 'booking_link_contact' }),
    ).toEqual({
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.BOOKING_LINK,
      stackParams: BOOKING_LINK_ANNOUNCEMENT_CONTACT_PARAMS,
    });
  });

  it('opens Marketing for marketing slug (feature broadcasts)', () => {
    expect(resolvePushDestination({ referenceType: 'screen', referenceId: 'marketing' })).toEqual({
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.MARKETING,
    });
    expect(
      resolvePushDestination({ referenceType: 'announcement', referenceId: 'marketing' }),
    ).toEqual({
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.MARKETING,
    });
  });

  it('opens QR code for qr_code slug (feature broadcasts)', () => {
    expect(resolvePushDestination({ referenceType: 'screen', referenceId: 'qr_code' })).toEqual({
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.QR_CODE,
    });
    expect(
      resolvePushDestination({ referenceType: 'announcement', referenceId: 'qr_code' }),
    ).toEqual({
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.QR_CODE,
    });
  });

  it('opens reviews settings for review_settings slug and path aliases', () => {
    const expected = {
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.REVIEWS,
      stackParams: REVIEWS_ANNOUNCEMENT_SETTINGS_PARAMS,
    };
    expect(
      resolvePushDestination({ referenceType: 'screen', referenceId: 'review_settings' }),
    ).toEqual(expected);
    expect(
      resolvePushDestination({ referenceType: 'screen', referenceId: 'reviews_settings' }),
    ).toEqual(expected);
    expect(
      resolvePushDestination({ referenceType: 'screen', referenceId: '/reviews/settings' }),
    ).toEqual(expected);
    expect(
      resolvePushDestination({
        referenceType: 'announcement',
        referenceId: 'review_settings',
      }),
    ).toEqual(expected);
    expect(resolvePushDestination({ referenceType: 'review_settings', referenceId: '' })).toEqual(
      expected,
    );
  });

  it('opens the reviews list for the reviews slug', () => {
    expect(resolvePushDestination({ referenceType: 'screen', referenceId: 'reviews' })).toEqual({
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.REVIEWS,
    });
  });

  it('opens notification settings for notification_settings slug and path aliases', () => {
    const expected = {
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.NOTIFICATIONS,
    };
    expect(
      resolvePushDestination({ referenceType: 'screen', referenceId: 'notification_settings' }),
    ).toEqual(expected);
    expect(
      resolvePushDestination({ referenceType: 'screen', referenceId: 'notifications' }),
    ).toEqual(expected);
    expect(
      resolvePushDestination({ referenceType: 'screen', referenceId: '/more/notifications' }),
    ).toEqual(expected);
    expect(
      resolvePushDestination({
        referenceType: 'announcement',
        referenceId: 'notification_settings',
      }),
    ).toEqual(expected);
  });

  it('opens business profile edit on booking link details tab', () => {
    expect(resolvePushDestination({ referenceType: 'screen', referenceId: 'profile' })).toEqual({
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.BOOKING_LINK,
      stackParams: {
        [BOOKING_LINK_ROUTE_PARAMS.OPEN_EDIT]: true,
        [BOOKING_LINK_ROUTE_PARAMS.EDIT_TAB]: BOOKING_LINK_EDIT_TAB_DETAILS,
      },
    });
  });

  it('falls back to home for unknown screen slugs', () => {
    expect(
      resolvePushDestination({ referenceType: 'screen', referenceId: 'unknown-screen' }),
    ).toEqual({ kind: 'home' });
  });

  it('maps booking_edit to root edit flow', () => {
    expect(
      resolvePushDestination({ referenceType: 'booking_edit', referenceId: 'bid-edit-1' }),
    ).toEqual({
      kind: 'root_stack',
      screen: ROUTES.EDIT_BOOKING,
      params: { bookingId: 'bid-edit-1' },
    });
  });

  it('maps booking and booking_request to booking details', () => {
    const expected = {
      kind: 'main_app_tab',
      tab: ROUTES.BOOKINGS,
      stackScreen: ROUTES.BOOKING_DETAILS,
      stackParams: { bookingId: 'bid-1' },
    };
    expect(resolvePushDestination({ referenceType: 'booking', referenceId: 'bid-1' })).toEqual(
      expected,
    );
    expect(
      resolvePushDestination({ referenceType: 'booking_request', referenceId: 'bid-1' }),
    ).toEqual(expected);
  });

  it('maps quote_edit to create quote flow', () => {
    expect(
      resolvePushDestination({ referenceType: 'quote_edit', referenceId: 'q-edit-1' }),
    ).toEqual({
      kind: 'root_stack',
      screen: ROUTES.CREATE_QUOTE,
      params: { quoteRequestId: 'q-edit-1' },
    });
  });

  it('maps customer to customer details', () => {
    expect(resolvePushDestination({ referenceType: 'customer', referenceId: 'cust-1' })).toEqual({
      kind: 'main_app_tab',
      tab: ROUTES.CUSTOMERS,
      stackScreen: ROUTES.CUSTOMER_DETAILS,
      stackParams: { customerId: 'cust-1' },
    });
  });

  it('maps subscriber and membership alias to subscriber detail', () => {
    const expected = {
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.SUBSCRIPTION_DETAIL,
      stackParams: { subscriptionId: 'mem-1' },
    };
    expect(resolvePushDestination({ referenceType: 'subscriber', referenceId: 'mem-1' })).toEqual(
      expected,
    );
    expect(resolvePushDestination({ referenceType: 'membership', referenceId: 'mem-1' })).toEqual(
      expected,
    );
  });

  it('maps subscriber without id to subscriptions hub', () => {
    expect(resolvePushDestination({ referenceType: 'subscriber', referenceId: '' })).toEqual({
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.SUBSCRIPTIONS,
    });
  });

  it('opens Expenses for expenses slug and path aliases', () => {
    const expected = {
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.EXPENSES,
    };
    expect(resolvePushDestination({ referenceType: 'screen', referenceId: 'expenses' })).toEqual(
      expected,
    );
    expect(
      resolvePushDestination({ referenceType: 'announcement', referenceId: 'expenses' }),
    ).toEqual(expected);
    expect(
      resolvePushDestination({ referenceType: 'screen', referenceId: '/more/expenses' }),
    ).toEqual(expected);
  });

  it('opens Team for team and teams slugs and the team path', () => {
    const expected = {
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.TEAM,
    };
    expect(resolvePushDestination({ referenceType: 'screen', referenceId: 'team' })).toEqual(
      expected,
    );
    expect(resolvePushDestination({ referenceType: 'screen', referenceId: 'teams' })).toEqual(
      expected,
    );
    expect(
      resolvePushDestination({ referenceType: 'announcement', referenceId: '/more/team' }),
    ).toEqual(expected);
  });

  it('maps remaining broadcast screens that do not need an entity id', () => {
    const cases = [
      ['help', { kind: 'main_app_tab', tab: ROUTES.MORE, stackScreen: ROUTES.HELP }],
      ['support', { kind: 'main_app_tab', tab: ROUTES.MORE, stackScreen: ROUTES.SUPPORT }],
      ['contact', { kind: 'main_app_tab', tab: ROUTES.MORE, stackScreen: ROUTES.SUPPORT }],
      ['legal', { kind: 'main_app_tab', tab: ROUTES.MORE, stackScreen: ROUTES.LEGAL }],
      ['privacy', { kind: 'main_app_tab', tab: ROUTES.MORE, stackScreen: ROUTES.LEGAL }],
      ['account', { kind: 'main_app_tab', tab: ROUTES.MORE, stackScreen: ROUTES.ACCOUNT_SETTINGS }],
      ['more', { kind: 'main_app_tab', tab: ROUTES.MORE, stackScreen: ROUTES.MORE_HOME }],
      ['sent_texts', { kind: 'main_app_tab', tab: ROUTES.MORE, stackScreen: ROUTES.SENT_TEXTS }],
      [
        'customer_texts',
        { kind: 'main_app_tab', tab: ROUTES.MORE, stackScreen: ROUTES.CUSTOMER_SMS_UPSELL },
      ],
      ['inbox', { kind: 'notifications_inbox' }],
      ['create_appointment', { kind: 'root_stack', screen: ROUTES.CREATE_APPOINTMENT }],
      ['create_payment', { kind: 'root_stack', screen: ROUTES.CREATE_PAYMENT }],
      ['create_quote', { kind: 'root_stack', screen: ROUTES.CREATE_QUOTE }],
      ['/more/help', { kind: 'main_app_tab', tab: ROUTES.MORE, stackScreen: ROUTES.HELP }],
      ['/notifications', { kind: 'notifications_inbox' }],
    ];

    for (const [referenceId, expected] of cases) {
      expect(resolvePushDestination({ referenceType: 'screen', referenceId })).toEqual(expected);
    }
  });

  it('maps subscriptions screen slug to subscriptions hub', () => {
    expect(
      resolvePushDestination({ referenceType: 'screen', referenceId: 'subscriptions' }),
    ).toEqual({
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.SUBSCRIPTIONS,
    });
  });

  it('returns noop when routing keys are empty', () => {
    expect(resolvePushDestination({ referenceType: '', referenceId: '' })).toEqual({
      kind: 'noop',
    });
  });

  it('falls back to home for unknown reference types', () => {
    expect(resolvePushDestination({ referenceType: 'alien', referenceId: 'x' })).toEqual({
      kind: 'home',
    });
  });

  it('maps an invoice to its bill with the list underneath', () => {
    expect(
      resolvePushDestination({
        referenceType: 'invoice',
        referenceId: '11111111-1111-1111-1111-111111111111',
      }),
    ).toEqual({
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.INVOICE_DETAIL,
      stackParams: { invoiceId: '11111111-1111-1111-1111-111111111111' },
      stackUnder: [ROUTES.INVOICES],
    });
  });

  it('maps an invoice with no id to the invoice list', () => {
    expect(resolvePushDestination({ referenceType: 'invoice', referenceId: '' })).toEqual({
      kind: 'main_app_tab',
      tab: ROUTES.MORE,
      stackScreen: ROUTES.INVOICES,
    });
  });
});
