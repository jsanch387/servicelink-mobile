import { useTranslation } from 'react-i18next';
import { CatalogFeatureHowItWorksSheet } from '../../components/CatalogFeatureHowItWorksSheet';
import { getServiceCategoriesHowItWorksCopy } from '../constants/serviceCategoriesHowItWorksCopy';

export function ServiceCategoriesHowItWorksSheet({ visible, onRequestClose }) {
  useTranslation();
  const copy = getServiceCategoriesHowItWorksCopy();

  return (
    <CatalogFeatureHowItWorksSheet
      dismissLabel={copy.dismissLabel}
      intro={copy.intro}
      items={copy.items}
      optionalNote={copy.optionalNote}
      title={copy.title}
      visible={visible}
      onRequestClose={onRequestClose}
    />
  );
}
