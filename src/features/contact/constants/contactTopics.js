import { i18n } from '../../../i18n';

const CONTACT_TOPIC_VALUES_LIST = ['feature_request', 'bug_report', 'other'];

export function getContactTopics() {
  return [
    { value: 'feature_request', label: i18n.t('contact.featureRequest') },
    { value: 'bug_report', label: i18n.t('contact.bugReport') },
    { value: 'other', label: i18n.t('contact.other') },
  ];
}

/** Server `topic` values for POST /api/contact */
export const CONTACT_TOPICS = getContactTopics();

export const CONTACT_TOPIC_VALUES = CONTACT_TOPIC_VALUES_LIST;

export const DEFAULT_CONTACT_TOPIC = 'bug_report';
