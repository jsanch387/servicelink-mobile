import { useTranslation } from 'react-i18next';
import { WhiteSegmentedTabs } from '../../../components/ui';
import { getReviewsScreenTabOptions } from '../constants/reviewsScreenTabs';

/**
 * Reviews screen tabs — Reviews and Settings.
 *
 * @param {{
 *   value: string;
 *   onChange: (id: string) => void;
 * }} props
 */
export function ReviewsScreenTabs({ value, onChange }) {
  useTranslation();
  return (
    <WhiteSegmentedTabs options={getReviewsScreenTabOptions()} value={value} onChange={onChange} />
  );
}
