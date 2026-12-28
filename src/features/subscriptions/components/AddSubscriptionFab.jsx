import { useTranslation } from 'react-i18next';
import { FloatingActionButton } from '../../../components/ui';

/**
 * Wrapper for subscription icon/copy; shared geometry lives in `FloatingActionButton`.
 */
export function AddSubscriptionFab({ onPress, bottom = 30 }) {
  const { t } = useTranslation();
  return (
    <FloatingActionButton
      accessibilityHint={t('subscriptions.addFabHint', {
        defaultValue: 'Opens a form to create a new subscription',
      })}
      accessibilityLabel={t('subscriptions.addSubscription')}
      bottom={bottom}
      iconName="layers-outline"
      onPress={onPress}
    />
  );
}
