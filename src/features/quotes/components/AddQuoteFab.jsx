import { useTranslation } from 'react-i18next';
import { FloatingActionButton } from '../../../components/ui';

/**
 * Wrapper for quote icon/copy; shared geometry lives in `FloatingActionButton`.
 */
export function AddQuoteFab({ onPress, bottom = 30 }) {
  const { t } = useTranslation();
  return (
    <FloatingActionButton
      accessibilityHint={t('quotes.createQuoteHint')}
      accessibilityLabel={t('quotes.createQuote')}
      bottom={bottom}
      iconName="receipt-outline"
      onPress={onPress}
    />
  );
}
