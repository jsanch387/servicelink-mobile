import { useTranslation } from 'react-i18next';
import { FloatingActionButton } from '../../../components/ui';

/**
 * @param {object} props
 * @param {() => void} props.onPress
 * @param {number} [props.bottom]
 */
export function AddInvoiceFab({ onPress, bottom = 30 }) {
  const { t } = useTranslation();
  return (
    <FloatingActionButton
      accessibilityHint={t('invoices.createInvoiceHint', {
        defaultValue: 'Starts a new invoice',
      })}
      accessibilityLabel={t('invoices.createInvoice')}
      bottom={bottom}
      iconName="document-text-outline"
      onPress={onPress}
    />
  );
}
