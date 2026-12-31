import { useTranslation } from 'react-i18next';
import { FloatingActionButton } from '../../../components/ui';

/**
 * Wrapper for customer icon/copy; shared geometry lives in `FloatingActionButton`.
 */
export function AddCustomerFab({ onPress, bottom = 30 }) {
  const { t } = useTranslation();
  return (
    <FloatingActionButton
      accessibilityHint={t('customers.addCustomerHint')}
      accessibilityLabel={t('customers.addCustomer')}
      bottom={bottom}
      iconName="person-outline"
      onPress={onPress}
    />
  );
}
