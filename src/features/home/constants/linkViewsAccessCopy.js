import { i18n } from '../../../i18n';

/**
 * App Store–safe copy for link-view time ranges (no in-app upgrade / Pro product language).
 */
export const linkViewsPeriodAccessCopy = {
  get sheetFooter() {
    return i18n.t('home.periodFooter');
  },
  get alertTitle() {
    return i18n.t('home.timeRange');
  },
  get alertMessage() {
    return i18n.t('home.periodAlertBody');
  },
  get inlineAction() {
    return i18n.t('home.signInOnTheWeb');
  },
};
