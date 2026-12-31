import { i18n } from '../../../i18n';

export function getReviewsHowItWorksCopy() {
  return {
    emptyTitle: i18n.t('reviews.noReviewsYet'),
    emptyLead: i18n.t('reviews.emptyLead'),
    items: [
      {
        icon: 'checkmark-circle-outline',
        title: i18n.t('reviews.markVisitComplete'),
        body: i18n.t('reviews.markVisitCompleteBody'),
      },
      {
        icon: 'receipt-outline',
        title: i18n.t('reviews.goesWithReceipt'),
        body: i18n.t('reviews.goesWithReceiptBody'),
      },
      {
        icon: 'star-outline',
        title: i18n.t('reviews.youChooseWhere'),
        body: i18n.t('reviews.youChooseWhereBody'),
      },
    ],
  };
}

export const REVIEWS_EMPTY_KNOWLEDGE_TITLE = i18n.t('reviews.noReviewsYet');
export const REVIEWS_EMPTY_KNOWLEDGE_LEAD = i18n.t('reviews.emptyLead');
export const REVIEWS_HOW_IT_WORKS_ITEMS = getReviewsHowItWorksCopy().items;
