import { WhiteSegmentedTabs } from '../../../components/ui';
import { useTranslation } from 'react-i18next';
import { getPaymentsScreenTabOptions } from '../constants/paymentsScreenTabs';

/**
 * Payments screen tabs — white selector segment (distinct from graph range dropdown).
 *
 * @param {{
 *   value: string;
 *   onChange: (id: string) => void;
 * }} props
 */
export function PaymentsScreenTabs({ value, onChange }) {
  useTranslation();
  return (
    <WhiteSegmentedTabs options={getPaymentsScreenTabOptions()} value={value} onChange={onChange} />
  );
}
