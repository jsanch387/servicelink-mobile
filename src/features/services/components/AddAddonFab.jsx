import { useTranslation } from 'react-i18next';
import { FloatingActionButton } from '../../../components/ui';

export function AddAddonFab({ onPress, bottom = 30 }) {
  const { t } = useTranslation();
  return (
    <FloatingActionButton
      accessibilityHint={t('services.addAddonHint')}
      accessibilityLabel={t('services.addAddon')}
      bottom={bottom}
      iconName="add"
      showBadge={false}
      onPress={onPress}
    />
  );
}
