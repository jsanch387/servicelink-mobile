/**
 * Single source of truth: stack/tab names, paths, and main tab bar config.
 * Import `ROUTES` / `PATHS` / `MAIN_TAB_CONFIG` — do not hardcode screen names in UI.
 */

export const ROUTES = {
  LOGIN: 'Login',
  SIGN_UP: 'SignUp',
  /** After email/password sign-up when Supabase requires email confirmation */
  CHECK_YOUR_EMAIL: 'CheckYourEmail',
  /** Enter OTP after login email step */
  LOGIN_EMAIL_CODE: 'LoginEmailCode',
  /** Opens ServiceLink forgot-password in the system browser */
  FORGOT_PASSWORD: 'ForgotPassword',
  /** First-time signup — blocks main tabs until finished */
  ONBOARDING: 'Onboarding',
  /** UI-only walkthrough of the 2-step setup. Nothing is saved. */
  ONBOARDING_PREVIEW: 'OnboardingPreview',
  /** Signed-in hire whose shop membership is `removed` */
  REMOVED_FROM_TEAM: 'RemovedFromTeam',
  /** Stack screen that hosts the bottom tab navigator */
  MAIN_APP: 'MainApp',
  HOME: 'Home',
  BOOKINGS: 'Bookings',
  BOOKINGS_LIST: 'BookingsList',
  BOOKING_DETAILS: 'BookingDetails',
  BOOKING_ACTIVITY: 'BookingActivity',
  EDIT_BOOKING: 'EditBooking',
  RESCHEDULE_BOOKING: 'RescheduleBooking',
  CUSTOMERS: 'Customers',
  CUSTOMERS_LIST: 'CustomersList',
  CUSTOMER_DETAILS: 'CustomerDetails',
  /** Customers stack — hides tab bar on full-screen flows like maintenance invite. */
  MAINTENANCE_INVITE: 'MaintenanceInvite',
  SERVICES: 'Services',
  SERVICES_LIST: 'ServicesList',
  SERVICES_CREATE: 'ServicesCreate',
  SERVICES_EDIT: 'ServicesEdit',
  AVAILABILITY: 'Availability',
  QUOTES: 'Quotes',
  /** More stack — quote request or sent quote detail. */
  QUOTE_DETAIL: 'QuoteDetail',
  /** More stack — business reviews inbox and replies. */
  REVIEWS: 'Reviews',
  /** More stack — owner assistant home. */
  ASSISTANT: 'Assistant',
  /** More stack — one assistant action: who it reaches, the message, send. */
  ASSISTANT_ACTION: 'AssistantAction',
  /** Root stack — assistant chat covers the tabs (back returns to Assistant). */
  ASSISTANT_CHAT: 'AssistantChat',
  /** More stack — maintenance enrollments inbox. */
  MAINTENANCE: 'Maintenance',
  /** More stack — single maintenance enrollment detail. */
  MAINTENANCE_DETAIL: 'MaintenanceDetail',
  /** More stack — shop team list. */
  TEAM: 'Team',
  /** More stack — one teammate (name, remove; later visits / stats). */
  TEAM_MEMBER_DETAILS: 'TeamMemberDetails',
  /** More stack — customer subscriptions inbox (plans + members). */
  SUBSCRIPTIONS: 'Subscriptions',
  /** More stack — single customer subscription detail. */
  SUBSCRIPTION_DETAIL: 'SubscriptionDetail',
  /** More stack — membership plan detail (share link, options). */
  SUBSCRIPTION_PLAN_DETAIL: 'SubscriptionPlanDetail',
  /** More stack — create or edit a membership plan. */
  SUBSCRIPTION_PLAN_FORM: 'SubscriptionPlanForm',
  /** More stack — name, visit length, and prices for one plan option. */
  SUBSCRIPTION_PLAN_OPTION: 'SubscriptionPlanOption',
  /** More stack — people subscribed to a single plan. */
  SUBSCRIPTION_PLAN_SUBSCRIBERS: 'SubscriptionPlanSubscribers',
  /** Root stack — build & send quote (hides tab bar; same pattern as CREATE_APPOINTMENT). */
  CREATE_QUOTE: 'CreateQuote',
  /** Root stack — create invoice. Open from Invoices today; bookings and Home can use the same route later. */
  CREATE_INVOICE: 'CreateInvoice',
  /** Root stack — white invoice sheet after the create flow, before send. */
  CREATE_INVOICE_PREVIEW: 'CreateInvoicePreview',
  BOOKING_LINK: 'BookingLink',
  /** More stack — shareable booking-link QR (Pro). */
  QR_CODE: 'QrCode',
  MARKETING: 'Marketing',
  /** More stack — promo code detail (edit / delete). */
  MARKETING_PROMO_DETAIL: 'MarketingPromoDetail',
  /** More stack — sale detail (edit / delete). */
  MARKETING_SALE_DETAIL: 'MarketingSaleDetail',
  MORE_PAYMENTS: 'MorePayments',
  PAYMENTS: 'Payments',
  /** More stack — business expenses list. */
  EXPENSES: 'Expenses',
  /** More stack — customer invoices. */
  INVOICES: 'Invoices',
  /** More stack — invoice document preview. */
  INVOICE_DETAIL: 'InvoiceDetail',
  /** Bottom tab: More (settings, business tools, support) */
  MORE: 'More',
  MORE_HOME: 'MoreHome',
  /** Stack screen name shown in devtools; path is `/more/account`. */
  ACCOUNT_SETTINGS: 'Account',
  /** More stack — push notification preferences. */
  NOTIFICATIONS: 'Notifications',
  /** More stack — outbound customer SMS timeline (`sms_messages`). */
  SENT_TEXTS: 'SentTexts',
  /** More stack — non-Pro customer SMS explainer + Subscribe (web). */
  CUSTOMER_SMS_UPSELL: 'CustomerSmsUpsell',
  /** Root stack — inbox from Home bell (back returns to tabs). */
  NOTIFICATIONS_INBOX: 'NotificationsInbox',
  /** Root stack — new appointment from home FAB (back returns to tabs). */
  CREATE_APPOINTMENT: 'CreateAppointment',
  /** Root stack — quick pay / payment link from home FAB (back returns to tabs). */
  CREATE_PAYMENT: 'CreatePayment',
  SUPPORT: 'Support',
  /** More stack — merchant help guides (Tap to Pay education, etc.). */
  HELP: 'Help',
  /** More stack — privacy policy & terms of service (hosted web links). */
  LEGAL: 'Legal',
};

export const PATHS = {
  LOGIN: '/login',
  SIGN_UP: '/sign-up',
  /** Next.js public route (opened in system browser from mobile). */
  AUTH_FORGOT_PASSWORD: '/auth/forgot-password',
  ONBOARDING: '/onboarding',
  HOME: '/',
  BOOKINGS: '/bookings',
  BOOKINGS_LIST: '/bookings/list',
  BOOKING_DETAILS: '/bookings/:bookingId',
  BOOKING_ACTIVITY: '/bookings/:bookingId/activity',
  EDIT_BOOKING: '/bookings/:bookingId/edit',
  RESCHEDULE_BOOKING: '/bookings/:bookingId/reschedule',
  CUSTOMERS: '/customers',
  CUSTOMERS_LIST: '/customers/list',
  CUSTOMER_DETAILS: '/customers/:customerId',
  MAINTENANCE_INVITE: '/customers/:customerId/maintenance-invite',
  SERVICES: '/services',
  SERVICES_LIST: '/services/list',
  SERVICES_CREATE: '/services/new',
  SERVICES_EDIT: '/services/:serviceId/edit',
  AVAILABILITY: '/availability',
  QUOTES: '/quotes',
  QUOTE_DETAIL: '/quotes/detail',
  REVIEWS: '/reviews',
  /** Reviews screen Settings tab. */
  REVIEWS_SETTINGS: '/reviews/settings',
  ASSISTANT: '/assistant',
  ASSISTANT_ACTION: '/assistant/action',
  ASSISTANT_CHAT: '/assistant/chat',
  MAINTENANCE: '/maintenance',
  MAINTENANCE_DETAIL: '/maintenance/detail',
  TEAM: '/more/team',
  TEAM_MEMBER_DETAILS: '/more/team/:memberId',
  SUBSCRIPTIONS: '/subscriptions',
  /** Matches `servicelinkmobile://subscriptions/subscribers/{uuid}` — `customer_memberships.id`. */
  SUBSCRIPTION_DETAIL: '/subscriptions/subscribers/:subscriptionId',
  SUBSCRIPTION_PLAN_DETAIL: '/subscriptions/plans/detail',
  SUBSCRIPTION_PLAN_FORM: '/subscriptions/plans/form',
  SUBSCRIPTION_PLAN_OPTION: '/subscriptions/plans/option',
  SUBSCRIPTION_PLAN_SUBSCRIBERS: '/subscriptions/plans/subscribers',
  CREATE_QUOTE: '/quotes/create',
  CREATE_INVOICE: '/invoices/create',
  CREATE_INVOICE_PREVIEW: '/invoices/create/preview',
  BOOKING_LINK: '/booking-link',
  QR_CODE: '/more/qr-code',
  MARKETING: '/marketing',
  MARKETING_PROMO_DETAIL: '/marketing/promos/:campaignId',
  MARKETING_SALE_DETAIL: '/marketing/sales/:campaignId',
  MORE_PAYMENTS: '/more/payments',
  PAYMENTS: '/payments',
  EXPENSES: '/more/expenses',
  INVOICES: '/more/invoices',
  INVOICE_DETAIL: '/more/invoices/detail',
  MORE: '/more',
  MORE_HOME: '/more/home',
  ACCOUNT_SETTINGS: '/more/account',
  NOTIFICATIONS: '/more/notifications',
  SENT_TEXTS: '/more/notifications/sent-texts',
  CUSTOMER_SMS_UPSELL: '/more/notifications/customer-texts',
  NOTIFICATIONS_INBOX: '/notifications',
  CREATE_APPOINTMENT: '/create-appointment',
  CREATE_PAYMENT: '/create-payment',
  SUPPORT: '/more/support',
  HELP: '/more/help',
  LEGAL: '/more/legal',
  /** Hosted legal pages on the Next.js site (opened from More tab). */
  PRIVACY_POLICY: '/privacy',
  TERMS_OF_SERVICE: '/terms',
  /** Web sign-up (App Store — account creation on web only). */
  WEB_SIGN_UP: '/signup',
};

/** Bottom tabs: order, English analytics labels, i18n keys, and Ionicons glyphs. */
export const MAIN_TAB_CONFIG = [
  { route: ROUTES.HOME, label: 'Home', labelKey: 'tabs.home', icon: 'grid-outline' },
  {
    route: ROUTES.BOOKINGS,
    label: 'Bookings',
    labelKey: 'tabs.bookings',
    icon: 'calendar-outline',
  },
  {
    route: ROUTES.CUSTOMERS,
    label: 'Customers',
    labelKey: 'tabs.customers',
    icon: 'people-outline',
  },
  // { route: ROUTES.PAYMENTS, label: 'Payments', labelKey: 'tabs.payments', icon: 'card-outline' },
  { route: ROUTES.MORE, label: 'More', labelKey: 'tabs.more', icon: 'ellipsis-horizontal' },
];
