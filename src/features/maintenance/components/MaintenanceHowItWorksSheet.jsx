import { useTranslation } from 'react-i18next';
import { CatalogFeatureHowItWorksSheet } from '../../services/components/CatalogFeatureHowItWorksSheet';

/**
 * @param {{ visible: boolean; onRequestClose: () => void }} props
 */
export function MaintenanceHowItWorksSheet({ visible, onRequestClose }) {
  const { t } = useTranslation();
  return (
    <CatalogFeatureHowItWorksSheet
      dismissLabel={t('common.gotIt')}
      intro={t('maintenance.sunsetBody')}
      items={[
        {
          icon: 'albums-outline',
          title: t('maintenance.howExistingTitle'),
          body: t('maintenance.howExistingBody'),
        },
        {
          icon: 'close-circle-outline',
          title: t('maintenance.howNoNewTitle'),
          body: t('maintenance.howNoNewBody'),
        },
        {
          icon: 'layers-outline',
          title: t('maintenance.howSubscriptionsTitle'),
          body: t('maintenance.howSubscriptionsBody'),
        },
      ]}
      optionalNote={t('maintenance.howOptionalNote')}
      title={t('maintenance.howItWorksTitle')}
      visible={visible}
      onRequestClose={onRequestClose}
    />
  );
}
