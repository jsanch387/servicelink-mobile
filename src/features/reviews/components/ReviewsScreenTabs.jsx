import { WhiteSegmentedTabs } from '../../../components/ui';
import { REVIEWS_SCREEN_TAB_OPTIONS } from '../constants/reviewsScreenTabs';

/**
 * Reviews screen tabs — Reviews and Settings.
 *
 * @param {{
 *   value: string;
 *   onChange: (id: string) => void;
 * }} props
 */
export function ReviewsScreenTabs({ value, onChange }) {
  return (
    <WhiteSegmentedTabs options={REVIEWS_SCREEN_TAB_OPTIONS} value={value} onChange={onChange} />
  );
}
