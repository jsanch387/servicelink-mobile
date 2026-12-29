import { useTranslation } from 'react-i18next';
import { FloatingActionButton } from '../../../components/ui';

export function AddCategoryFab({ onPress, bottom = 30 }) {
  const { t } = useTranslation();
  return (
    <FloatingActionButton
      accessibilityHint={t('services.addCategoryHint')}
      accessibilityLabel={t('services.addCategory')}
      bottom={bottom}
      iconName="add"
      showBadge={false}
      onPress={onPress}
    />
  );
}
