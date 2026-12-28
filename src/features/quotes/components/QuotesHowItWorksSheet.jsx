import { useTranslation } from 'react-i18next';
import { CatalogFeatureHowItWorksSheet } from '../../services/components/CatalogFeatureHowItWorksSheet';
import { getQuotesHowItWorksCopy } from '../constants/quotesHowItWorksCopy';

/**
 * @param {{ visible: boolean; onRequestClose: () => void }} props
 */
export function QuotesHowItWorksSheet({ visible, onRequestClose }) {
  useTranslation();
  const copy = getQuotesHowItWorksCopy();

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
