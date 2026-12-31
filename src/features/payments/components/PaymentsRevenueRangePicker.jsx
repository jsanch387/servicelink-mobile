import { useTranslation } from 'react-i18next';
import { TimeRangePicker } from '../../../components/ui';
import { REVENUE_RANGE, getRevenueRangeOptions } from '../constants/paymentsRevenueRanges';

/**
 * Payments revenue time range — shared `TimeRangePicker` with Custom dates.
 *
 * @param {{
 *   value: string;
 *   customFromYmd?: string | null;
 *   customToYmd?: string | null;
 *   onChange: (id: string) => void;
 *   onSelectCustom: (next: { fromYmd: string; toYmd: string }) => void;
 * }} props
 */
export function PaymentsRevenueRangePicker({
  value,
  customFromYmd = null,
  customToYmd = null,
  onChange,
  onSelectCustom,
}) {
  useTranslation();
  const rangeOptions = getRevenueRangeOptions().map((opt) => ({
    key: opt.id,
    label: opt.label,
  }));
  return (
    <TimeRangePicker
      customFromYmd={customFromYmd}
      customKey={REVENUE_RANGE.CUSTOM}
      customToYmd={customToYmd}
      options={rangeOptions}
      value={value}
      onChange={onChange}
      onSelectCustom={onSelectCustom}
    />
  );
}
