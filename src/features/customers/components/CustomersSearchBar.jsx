import { useTranslation } from 'react-i18next';
import { SurfaceTextField } from '../../../components/ui';

/** Same centered placeholder treatment as the other form fields. */
export function CustomersSearchBar({ value, onChangeText }) {
  const { t } = useTranslation();
  return (
    <SurfaceTextField
      accessibilityLabel={t('customers.searchCustomers')}
      autoCapitalize="none"
      autoCorrect={false}
      clearButtonMode="while-editing"
      containerStyle={searchFieldStyle}
      leftIcon="search-outline"
      placeholder={t('customers.searchPlaceholder')}
      returnKeyType="search"
      value={value}
      onChangeText={onChangeText}
    />
  );
}

const searchFieldStyle = {
  marginBottom: 14,
};
