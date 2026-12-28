import { useTranslation } from 'react-i18next';
import { SurfaceTextField } from '../../../components/ui';

/**
 * @param {object} props
 * @param {string} props.value
 * @param {(text: string) => void} props.onChangeText
 */
export function InvoiceSearchBar({ value, onChangeText }) {
  const { t } = useTranslation();
  return (
    <SurfaceTextField
      accessibilityLabel={t('invoices.searchInvoices')}
      autoCapitalize="none"
      autoCorrect={false}
      clearButtonMode="while-editing"
      containerStyle={searchFieldStyle}
      leftIcon="search-outline"
      placeholder={t('invoices.searchPlaceholder')}
      returnKeyType="search"
      value={value}
      onChangeText={onChangeText}
    />
  );
}

const searchFieldStyle = {
  marginBottom: 0,
};
