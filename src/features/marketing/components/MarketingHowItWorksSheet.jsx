import { useTranslation } from 'react-i18next';
import { CatalogFeatureHowItWorksSheet } from '../../services/components/CatalogFeatureHowItWorksSheet';
import { MARKETING_TAB_PROMOS, MARKETING_TAB_SALES } from '../constants';
import { getMarketingHowItWorksByTab } from '../constants/marketingHowItWorksCopy';

/**
 * @param {{ visible: boolean; onRequestClose: () => void; isPromosTab: boolean }} props
 */
export function MarketingHowItWorksSheet({ visible, onRequestClose, isPromosTab }) {
  useTranslation();
  const copy =
    getMarketingHowItWorksByTab()[isPromosTab ? MARKETING_TAB_PROMOS : MARKETING_TAB_SALES];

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
