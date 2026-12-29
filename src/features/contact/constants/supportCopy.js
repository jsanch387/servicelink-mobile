import { i18n } from '../../../i18n';

export function getSupportCopy() {
  return {
    intro: i18n.t('contact.intro'),
    replyTo: i18n.t('contact.replyTo'),
    yourAccountEmail: i18n.t('contact.yourAccountEmail'),
    topic: i18n.t('contact.topic'),
    chooseTopic: i18n.t('contact.chooseTopic'),
    message: i18n.t('contact.message'),
    messagePlaceholder: i18n.t('contact.messagePlaceholder'),
    sendMessage: i18n.t('contact.sendMessage'),
    sendingMessage: i18n.t('contact.sendingMessage'),
    sending: i18n.t('contact.sending'),
    thanksBody: i18n.t('contact.thanksBody'),
    messageSent: i18n.t('contact.messageSent'),
    messageNotSent: i18n.t('contact.messageNotSent'),
    couldntSend: i18n.t('contact.couldntSend', { defaultValue: 'Couldn’t send' }),
  };
}

export function getContactTryAgainInMinutes(minutes) {
  const count = Math.max(1, minutes);
  const key = count === 1 ? 'contact.tryAgainInMinutes_one' : 'contact.tryAgainInMinutes_other';
  return i18n.t(key, { count });
}

export const SUPPORT_INTRO = i18n.t('contact.intro');
export const SUPPORT_REPLY_TO = i18n.t('contact.replyTo');
export const SUPPORT_YOUR_ACCOUNT_EMAIL = i18n.t('contact.yourAccountEmail');
export const SUPPORT_TOPIC = i18n.t('contact.topic');
export const SUPPORT_CHOOSE_TOPIC = i18n.t('contact.chooseTopic');
export const SUPPORT_MESSAGE = i18n.t('contact.message');
export const SUPPORT_SEND_MESSAGE = i18n.t('contact.sendMessage');
export const SUPPORT_SENDING_MESSAGE = i18n.t('contact.sendingMessage');
export const SUPPORT_SENDING = i18n.t('contact.sending');
export const SUPPORT_THANKS_BODY = i18n.t('contact.thanksBody');
export const SUPPORT_MESSAGE_SENT = i18n.t('contact.messageSent');
export const SUPPORT_MESSAGE_NOT_SENT = i18n.t('contact.messageNotSent');
export const SUPPORT_COULDNT_SEND = i18n.t('contact.couldntSend', {
  defaultValue: 'Couldn’t send',
});
