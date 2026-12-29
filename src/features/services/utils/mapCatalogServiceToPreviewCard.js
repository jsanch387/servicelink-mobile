import { i18n } from '../../../i18n';
import { SERVICE_DESCRIPTION_PREVIEW_CHARS } from './servicePreviewCopy';

/**
 * Maps a catalog service row (from {@link buildServicesCatalogModel}) to props for {@link ServicePreviewCard}.
 */
export function mapCatalogServiceToPreviewCard(service) {
  const description =
    String(service?.description ?? '').trim() || i18n.t('services.noDescriptionYet');
  return {
    id: String(service?.id ?? ''),
    title: String(service?.name ?? i18n.t('common.service')),
    price: String(service?.priceLabel ?? '$0'),
    description,
    isLongDescription: description.length > SERVICE_DESCRIPTION_PREVIEW_CHARS,
    duration: String(
      service?.durationLabel ?? i18n.t('services.durationZero', { defaultValue: '0 min' }),
    ),
  };
}
