import { useTranslation } from 'react-i18next';
import { SegmentedToggle } from '../../../components/ui/SegmentedToggle';

export const ENTITY_VIEW_SERVICES = 'services';
export const ENTITY_VIEW_CATEGORIES = 'categories';
export const ENTITY_VIEW_ADDONS = 'addons';

export function SegmentedEntityToggle({ selected, onSelect }) {
  const { t } = useTranslation();
  const options = [
    { key: ENTITY_VIEW_SERVICES, label: t('nav.services') },
    { key: ENTITY_VIEW_CATEGORIES, label: t('services.categories') },
    { key: ENTITY_VIEW_ADDONS, label: t('services.addons') },
  ];
  return <SegmentedToggle options={options} selected={selected} onSelect={onSelect} />;
}
