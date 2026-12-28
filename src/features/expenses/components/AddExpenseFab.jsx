import { useTranslation } from 'react-i18next';
import { FloatingActionButton } from '../../../components/ui';

export function AddExpenseFab({ onPress, bottom = 30 }) {
  const { t } = useTranslation();
  return (
    <FloatingActionButton
      accessibilityHint={t('expenses.addExpenseHint', {
        defaultValue: 'Opens a form to add an expense',
      })}
      accessibilityLabel={t('expenses.addExpense')}
      bottom={bottom}
      iconName="receipt-outline"
      onPress={onPress}
    />
  );
}
