import { useTranslation } from 'react-i18next';
import { FloatingActionButton } from '../../../components/ui';

export function AddServiceFab({ onPress, bottom = 30 }) {
  const { t } = useTranslation();
  return (
    <FloatingActionButton
      accessibilityHint={t('services.addServiceHint')}
      accessibilityLabel={t('services.addService')}
      bottom={bottom}
      iconName="albums-outline"
      onPress={onPress}
    />
  );
}
