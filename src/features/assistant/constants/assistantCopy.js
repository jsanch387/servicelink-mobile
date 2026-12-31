import { i18n } from '../../../i18n';

/** Catalog keys not in en.json/es.json yet. English default keeps tests stable. */
function pending(key, english, options) {
  return i18n.t(key, { defaultValue: english, ...options });
}

export function getAssistantCopy() {
  return {
    introNone: i18n.t('assistant.nothingNeedsAttention'),
    emptyDetail: i18n.t('assistant.emptyDetail'),
    introOne: i18n.t('assistant.oneThing'),
    introTwo: i18n.t('assistant.twoThings'),
    askLabel: i18n.t('assistant.askAboutBusiness'),
    chatTitle: i18n.t('assistant.askAnything'),
    chatSubtitle: i18n.t('assistant.chatSubtitle'),
    chatSuggestions: i18n.t('assistant.suggestions'),
    chatThinking: i18n.t('assistant.thinking'),
    thinkingWord: pending('assistant.thinkingWord', 'Thinking'),
    chatProTitle: i18n.t('assistant.proTitle'),
    chatProMessage: i18n.t('assistant.proMessage'),
    chatLimitMessage: i18n.t('assistant.limitMessage'),
    welcomeTitle: i18n.t('assistant.welcome'),
    welcomeSteps: [
      {
        id: 'hello',
        title: i18n.t('assistant.helloTitle'),
        body: i18n.t('assistant.helloBody'),
      },
      {
        id: 'help',
        title: i18n.t('assistant.howICanHelp'),
        bullets: [
          {
            icon: 'star-outline',
            label: i18n.t('assistant.helpReviews'),
          },
          {
            icon: 'repeat-outline',
            label: i18n.t('assistant.helpRebook'),
          },
          {
            icon: 'chatbubble-outline',
            label: i18n.t('assistant.helpFollowUp'),
          },
        ],
      },
      {
        id: 'ask',
        title: i18n.t('assistant.askMeTitle'),
        body: i18n.t('assistant.askMeBody'),
      },
    ],
    sendProTitle: i18n.t('assistant.proTitle'),
    sendProMessage: i18n.t('assistant.sendProMessage'),
    chatPrompts: [
      i18n.t('assistant.promptLastMonth'),
      i18n.t('assistant.promptSchedule'),
      i18n.t('assistant.promptFollowUp'),
      i18n.t('assistant.promptMenu'),
    ],
    reviewDetail: i18n.t('assistant.reviewDetail'),
    reviewAction: i18n.t('assistant.sendAMessage'),
    rebookDetail: i18n.t('assistant.rebookDetail'),
    rebookAction: i18n.t('assistant.tryToRebook'),
    skip: i18n.t('common.skip'),
    back: i18n.t('common.back'),
    next: i18n.t('common.next'),
    today: i18n.t('common.today'),
    navTitle: i18n.t('nav.assistant'),
    customerFallback: i18n.t('common.customer'),
    getStarted: pending('assistant.getStarted', 'Get started'),
    dismiss: pending('assistant.dismiss', 'Dismiss'),
    welcomeStepsA11y: pending('assistant.welcomeStepsA11y', 'Welcome steps'),
    message: pending('assistant.message', 'Message'),
    send: pending('assistant.send', 'Send'),
    sendingTo: pending('assistant.sendingTo', 'Sending to'),
    noCustomersToMessage: pending('assistant.noCustomersToMessage', 'No customers to message.'),
    actionUnavailable: pending(
      'assistant.actionUnavailable',
      'This action is no longer available.',
    ),
    messageMissing: pending('assistant.messageMissing', 'The message is missing.'),
    askForReviews: pending('assistant.askForReviews', 'Ask for reviews'),
    checkIn: pending('assistant.checkIn', 'Check in'),
    loadingAssistant: pending('assistant.loadingAssistant', 'Loading assistant'),
    loadingMessage: pending('assistant.loadingMessage', 'Loading message'),
    replyA11y: pending('assistant.replyA11y', 'Assistant reply'),
    sendOneText: pending('assistant.sendOneText', 'Send 1 text'),
    sentOneText: pending('assistant.sentOneText', 'Sent 1 text.'),
    sendBacklog: pending(
      'assistant.sendBacklog',
      'Others are still here if you want another batch.',
    ),
    couldntSendTexts: pending('assistant.couldntSendTexts', "Couldn't send those texts."),
    failCouldntBeSent: pending('assistant.failCouldntBeSent', "couldn't be sent"),
    failPhrases: {
      no_phone: pending('assistant.failNoPhone', 'is missing a phone number'),
      invalid_number: pending('assistant.failInvalidNumber', 'has a number we cannot text'),
      sms_opt_out: pending('assistant.failOptOut', 'opted out of texts'),
      limit_reached: pending('assistant.failLimitReached', 'hit the monthly text limit'),
      invalid_body: pending('assistant.failInvalidBody', 'had no message'),
      already_reviewed: pending('assistant.failAlreadyReviewed', 'already left a review'),
      no_booking: pending('assistant.failNoBooking', 'could not get a review link'),
      review_link_failed: pending('assistant.failNoBooking', 'could not get a review link'),
      duplicate: pending('assistant.failDuplicate', 'already got a text today'),
      not_configured: pending('assistant.failCouldNotText', 'could not be texted'),
      not_eligible: pending('assistant.failCouldNotText', 'could not be texted'),
      record_failed: pending(
        'assistant.failRecordFailed',
        'may have been texted, but it was not saved',
      ),
    },
    genericError: pending('assistant.genericError', 'Something went wrong. Try again.'),
    signInAgain: pending('assistant.signInAgain', 'Sign in again to use the assistant.'),
    noAccess: pending('assistant.noAccess', "You don't have access to this."),
    questionNotSent: pending('assistant.questionNotSent', 'That question could not be sent.'),
    tryAgainMinutes: pending('assistant.tryAgainMinutes', 'Try again in a few minutes.'),
    askUnavailableTemp: pending('assistant.askUnavailableTemp', 'Ask is temporarily unavailable.'),
    askUnavailable: pending('assistant.askUnavailable', 'Ask is unavailable right now.'),
    checkConnection: pending('assistant.checkConnection', 'Check your connection and try again.'),
    noAccessToSend: pending(
      'assistant.noAccessToSend',
      "You don't have access to send these texts.",
    ),
    textsNotSent: pending('assistant.textsNotSent', 'Those texts could not be sent. Try again.'),
    loadError: pending('assistant.loadError', 'Could not load your assistant.'),
    noAccessToCustomers: pending(
      'assistant.noAccessToCustomers',
      "You don't have access to customers.",
    ),
    networkError: pending(
      'assistant.networkError',
      'Network error. Check your connection and try again.',
    ),
    usageLoadError: pending('assistant.usageLoadError', 'Could not load Assistant usage.'),
    noAnswer: pending('assistant.noAnswer', 'No answer came back. Try again.'),
  };
}

export function getAssistantPrepareCopy() {
  const copy = getAssistantCopy();
  return {
    review_followup: {
      title: copy.askForReviews,
      subtitle: '',
    },
    rebook_checkin: {
      title: copy.checkIn,
      subtitle: '',
    },
  };
}

export function getAssistantStepOf(current, total) {
  return pending('assistant.stepOf', 'Step {{current}} of {{total}}', { current, total });
}

export function getAssistantCustomerCountLabel(count) {
  if (count === 1) {
    return pending('assistant.customerCount_one', '{{count}} customer', { count });
  }
  return pending('assistant.customerCount_other', '{{count}} customers', { count });
}

export function getAssistantUsageLabel(left, unit = 'text') {
  if (unit === 'question') {
    if (left === 0) {
      return pending('assistant.noQuestionsLeft', 'No questions left this month');
    }
    if (left === 1) {
      return pending('assistant.oneQuestionLeft', '1 question left this month');
    }
    return pending('assistant.questionsLeft', '{{count}} questions left this month', {
      count: left,
    });
  }
  if (left === 0) return pending('assistant.noTextsLeft', 'No texts left this month');
  if (left === 1) return pending('assistant.oneTextLeft', '1 text left this month');
  return pending('assistant.textsLeft', '{{count}} texts left this month', { count: left });
}

export function getAssistantSendCountLabel(count) {
  return pending('assistant.sendCountTexts', 'Send {{count}} texts', { count });
}

export function getAssistantSentCountLabel(count) {
  return pending('assistant.sentCountTexts', 'Sent {{count}} texts.', { count });
}

export function getAssistantSendBatchCapMessage(count) {
  return pending('assistant.sendBatchCap', 'Send up to {{count}} texts at a time.', { count });
}

export function getAssistantMonthLimitMessage(limit) {
  return pending('assistant.monthLimitReached', 'Monthly text limit reached ({{limit}}).', {
    limit,
  });
}

export function getAssistantFailNamed(name, phrase) {
  return pending('assistant.failNamed', '{{name}} {{phrase}}.', { name, phrase });
}

export function getAssistantFailUnnamed(phrase) {
  return pending('assistant.failUnnamed', '1 {{phrase}}.', { phrase });
}

export function getAssistantFailMany(count) {
  return pending('assistant.failMany', "{{count}} couldn't be sent.", { count });
}

/** Intro when the server returns no due customers. */
export const ASSISTANT_INTRO_NONE = i18n.t('assistant.nothingNeedsAttention');

/** Shown under the empty title when both due lists are empty. */
export const ASSISTANT_EMPTY_DETAIL = i18n.t('assistant.emptyDetail');

/** Intro when only one summary card has people. */
export const ASSISTANT_INTRO_ONE = i18n.t('assistant.oneThing');

/** Intro when both summary cards have people. */
export const ASSISTANT_INTRO_TWO = i18n.t('assistant.twoThings');

export const ASSISTANT_ASK_LABEL = i18n.t('assistant.askAboutBusiness');
export const ASSISTANT_CHAT_TITLE = i18n.t('assistant.askAnything');
export const ASSISTANT_CHAT_SUBTITLE = i18n.t('assistant.chatSubtitle');
export const ASSISTANT_CHAT_SUGGESTIONS = i18n.t('assistant.suggestions');
export const ASSISTANT_CHAT_THINKING = i18n.t('assistant.thinking');
export const ASSISTANT_CHAT_PRO_TITLE = i18n.t('assistant.proTitle');
export const ASSISTANT_CHAT_PRO_MESSAGE = i18n.t('assistant.proMessage');
export const ASSISTANT_CHAT_LIMIT_MESSAGE = i18n.t('assistant.limitMessage');
export const ASSISTANT_WELCOME_TITLE = i18n.t('assistant.welcome');

/** First-run steps. Copy matches the web welcome modal. Frozen English at load. */
export const ASSISTANT_WELCOME_STEPS = getAssistantCopy().welcomeSteps;

export const ASSISTANT_SEND_PRO_TITLE = i18n.t('assistant.proTitle');
export const ASSISTANT_SEND_PRO_MESSAGE = i18n.t('assistant.sendProMessage');

export const ASSISTANT_CHAT_PROMPTS = getAssistantCopy().chatPrompts;

export const ASSISTANT_REVIEW_DETAIL = i18n.t('assistant.reviewDetail');
export const ASSISTANT_REVIEW_ACTION = i18n.t('assistant.sendAMessage');
export const ASSISTANT_REBOOK_DETAIL = i18n.t('assistant.rebookDetail');
export const ASSISTANT_REBOOK_ACTION = i18n.t('assistant.tryToRebook');
