import { useTranslation } from 'react-i18next';
import { CatalogFeatureHowItWorksSheet } from '../../services/components/CatalogFeatureHowItWorksSheet';
import { getTeamHowItWorksCopy } from '../constants/teamHowItWorksCopy';

/**
 * @param {{ visible: boolean; onRequestClose: () => void }} props
 */
export function TeamHowItWorksSheet({ visible, onRequestClose }) {
  useTranslation();
  const copy = getTeamHowItWorksCopy();

  return (
    <CatalogFeatureHowItWorksSheet
      dismissLabel={copy.dismissLabel}
      intro={copy.intro}
      items={copy.items}
      title={copy.title}
      visible={visible}
      onRequestClose={onRequestClose}
    />
  );
}
