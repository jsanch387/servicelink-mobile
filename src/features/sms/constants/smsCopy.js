import { i18n } from '../../../i18n';

export function getSmsCopy() {
  return {
    emptyTitle: i18n.t('sms.emptyTitle', { defaultValue: 'No messages sent yet' }),
    emptyDetail: i18n.t('sms.emptyDetail', {
      defaultValue: 'Customer message notifications will show up here.',
    }),
    noBusinessProfile: i18n.t('sms.noBusinessProfile', {
      defaultValue: 'No business profile',
    }),
    noBusinessDetail: i18n.t('sms.noBusinessDetail', {
      defaultValue: 'Finish setting up your business profile to track customer messages.',
    }),
    previewBanner: i18n.t('sms.previewBanner', {
      defaultValue: 'Preview sample messages — real sends will replace these.',
    }),
    loadOlder: i18n.t('sms.loadOlder', { defaultValue: 'Load older' }),
    loadOlderHint: i18n.t('sms.loadOlderHint', {
      defaultValue: 'Loads older messages sent to customers',
    }),
    couldNotLoadSent: i18n.t('sms.couldNotLoadSent', {
      defaultValue: 'Could not load sent messages',
    }),
    couldNotLoadBusiness: i18n.t('sms.couldNotLoadBusiness', {
      defaultValue: 'Could not load business',
    }),
    loadingSent: i18n.t('sms.loadingSent', { defaultValue: 'Loading sent messages' }),
    hideMessage: i18n.t('sms.hideMessage', { defaultValue: 'Hides the text message' }),
    showMessage: i18n.t('sms.showMessage', { defaultValue: 'Shows the text message' }),
    phoneUnavailable: i18n.t('sms.phoneUnavailable', { defaultValue: 'Phone unavailable' }),
    optedOutBody: i18n.t('sms.optedOutBody', {
      defaultValue: 'Not sent — this customer opted out of texts.',
    }),
    textMessage: i18n.t('sms.textMessage', { defaultValue: 'Text message' }),
    upsellTitle: i18n.t('sms.upsellTitle', {
      defaultValue: 'We text your customers for you',
    }),
    subscribe: i18n.t('subscriptions.subscribe'),
    subscribeHint: i18n.t('sms.subscribeHint', {
      defaultValue: 'Opens ServiceLink on the web to manage your subscription',
    }),
    tryAgain: i18n.t('common.tryAgain'),
  };
}

export function getSmsExampleTextA11y(body) {
  return i18n.t('sms.exampleTextA11y', {
    body,
    defaultValue: 'Example text message: {{body}}',
  });
}

export function getSmsMessageTypeLabels() {
  return {
    booking_confirmation: i18n.t('sms.typeBookingConfirmation', {
      defaultValue: 'Booking confirmation',
    }),
    on_the_way: i18n.t('sms.typeOnTheWay', { defaultValue: 'On the way' }),
    job_started: i18n.t('sms.typeJobStarted', { defaultValue: 'Job started' }),
    work_finished: i18n.t('sms.typeWorkFinished', { defaultValue: 'Work finished' }),
    job_completed: i18n.t('sms.typeJobCompleted', { defaultValue: 'Job completed' }),
    reminder: i18n.t('sms.typeReminder', { defaultValue: 'Reminder' }),
    invoice: i18n.t('sms.typeInvoice', { defaultValue: 'Invoice' }),
  };
}

export function getSmsStatusLabel(status) {
  const key = typeof status === 'string' ? status.trim().toLowerCase() : '';
  if (key === 'delivered') {
    return i18n.t('sms.statusDelivered', { defaultValue: 'Delivered' });
  }
  if (key === 'sent') {
    return i18n.t('sms.statusSent', { defaultValue: 'Sent' });
  }
  if (key === 'queued') {
    return i18n.t('sms.statusQueued', { defaultValue: 'Queued' });
  }
  if (key === 'failed') {
    return i18n.t('sms.statusFailed', { defaultValue: 'Failed' });
  }
  if (key === 'undelivered') {
    return i18n.t('sms.statusUndelivered', { defaultValue: 'Undelivered' });
  }
  if (key === 'skipped_opt_out') {
    return i18n.t('sms.statusOptedOut', { defaultValue: 'Opted out' });
  }
  if (!key) {
    return i18n.t('sms.statusUnknown', { defaultValue: 'Unknown' });
  }
  return key.charAt(0).toUpperCase() + key.slice(1);
}

export const SMS_EMPTY_TITLE = i18n.t('sms.emptyTitle', {
  defaultValue: 'No messages sent yet',
});
export const SMS_EMPTY_DETAIL = i18n.t('sms.emptyDetail', {
  defaultValue: 'Customer message notifications will show up here.',
});
export const SMS_NO_BUSINESS_PROFILE = i18n.t('sms.noBusinessProfile', {
  defaultValue: 'No business profile',
});
export const SMS_NO_BUSINESS_DETAIL = i18n.t('sms.noBusinessDetail', {
  defaultValue: 'Finish setting up your business profile to track customer messages.',
});
export const SMS_LOAD_OLDER = i18n.t('sms.loadOlder', { defaultValue: 'Load older' });
export const SMS_UPSELL_TITLE = i18n.t('sms.upsellTitle', {
  defaultValue: 'We text your customers for you',
});
