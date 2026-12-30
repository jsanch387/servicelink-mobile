import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CatalogHowItWorksLink } from '../../services/components/CatalogHowItWorksLink';
import { MaintenanceHowItWorksSheet } from './MaintenanceHowItWorksSheet';

export function MaintenanceHowItWorks() {
  const { t } = useTranslation();
  const [sheetVisible, setSheetVisible] = useState(false);

  return (
    <>
      <CatalogHowItWorksLink
        accessibilityHint={t('maintenance.howItWorksHint')}
        label={t('maintenance.howItWorks')}
        onPress={() => setSheetVisible(true)}
      />
      <MaintenanceHowItWorksSheet
        visible={sheetVisible}
        onRequestClose={() => setSheetVisible(false)}
      />
    </>
  );
}
