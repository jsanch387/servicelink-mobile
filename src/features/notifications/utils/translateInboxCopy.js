import { i18n } from '../../../i18n';

const HEADLINE_KEYS = {
  'New appointment': 'inbox.newAppointment',
  'New quote': 'inbox.newQuote',
  'New payment': 'inbox.newPayment',
  'Payment failed': 'inbox.paymentFailed',
  'Quote accepted': 'inbox.quoteAccepted',
  'Quote declined': 'inbox.quoteDeclined',
  'Quote expired': 'inbox.quoteExpired',
  'Appointment canceled': 'inbox.appointmentCanceled',
  'Appointment updated': 'inbox.appointmentUpdated',
  'Upcoming appointment': 'inbox.upcomingAppointment',
  'New appointment request': 'inbox.newAppointmentRequest',
  'New review': 'inbox.newReview',
  'Invoice paid': 'inbox.invoicePaid',
  'Job assigned': 'inbox.jobAssigned',
  'Customer update': 'inbox.customerUpdate',
  'Billing update': 'inbox.billingUpdate',
  Update: 'inbox.update',
  'Quote request waiting': 'inbox.quoteRequestWaiting',
  'New quote request': 'inbox.newQuoteRequest',
  'New subscriber': 'inbox.newSubscriber',
  'Subscription needs a visit': 'inbox.subscriptionNeedsVisit',
  'Appointment created': 'inbox.appointmentCreated',
};

const EXACT_SUBTITLES = {
  'you have an appointment coming up.': 'inbox.appointmentComingUp',
  'schedule a visit': 'inbox.scheduleVisit',
};

function customerLabel(name) {
  return name.trim().toLowerCase() === 'a customer' ? i18n.t('inbox.aCustomer') : name;
}

/** Translate a known inbox headline. Unknown server titles stay as stored. */
export function translateInboxHeadline(displayTitle) {
  const raw = String(displayTitle ?? '').trim();
  const key = HEADLINE_KEYS[raw];
  return key ? i18n.t(key) : raw;
}

/**
 * Translate known server subtitle copy. Names, amounts, and service titles stay as stored.
 */
export function translateInboxSubtitle(subtitle) {
  const raw = String(subtitle ?? '').trim();
  if (!raw) return '';

  const exact = EXACT_SUBTITLES[raw.toLowerCase()];
  if (exact) return i18n.t(exact);

  const from = /^from\s+(.+)$/i.exec(raw);
  if (from?.[1]) return i18n.t('inbox.fromName', { name: from[1] });

  const forName = /^for\s+(.+)$/i.exec(raw);
  if (forName?.[1]) return i18n.t('inbox.forName', { name: forName[1] });

  const jobs = /^(\d+)\s+jobs?\s+·\s+(.+)$/i.exec(raw);
  if (jobs) {
    return i18n.t('inbox.jobsFor', { count: Number(jobs[1]), name: jobs[2] });
  }

  const quotes = /^(\d+)\s+quotes?\s+(?:is|are) waiting on you\.?$/i.exec(raw);
  if (quotes) return i18n.t('inbox.quotesWaiting', { count: Number(quotes[1]) });

  const scheduleFor = /^schedule a visit for\s+(.+)$/i.exec(raw);
  if (scheduleFor?.[1]) return i18n.t('inbox.scheduleVisitFor', { name: scheduleFor[1] });

  const subscribedTo = /^(.+?)\s+subscribed to\s+(.+)$/i.exec(raw);
  if (subscribedTo) {
    return i18n.t('inbox.subscribedTo', {
      name: customerLabel(subscribedTo[1]),
      plan: subscribedTo[2],
    });
  }

  const subscribed = /^(.+?)\s+subscribed$/i.exec(raw);
  if (subscribed) {
    return i18n.t('inbox.subscribed', { name: customerLabel(subscribed[1]) });
  }

  return raw;
}
