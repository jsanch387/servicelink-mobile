import { useTranslation } from 'react-i18next';
import { CatalogFeatureHowItWorksSheet } from './CatalogFeatureHowItWorksSheet';
import { getServiceAddonsHowItWorksCopy } from '../constants/serviceAddonsHowItWorksCopy';

export function ServiceAddonsHowItWorksSheet({ visible, onRequestClose }) {
  useTranslation();
  const copy = getServiceAddonsHowItWorksCopy();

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
