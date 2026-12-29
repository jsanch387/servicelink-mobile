import { i18n } from '../../../i18n';

/**
 * Plain-language checks for the new-service screen.
 * Returns a message to show, or null when the draft can be saved.
 *
 * @param {{
 *   name?: string;
 *   description?: string;
 *   price?: string;
 *   durationHHmm?: string;
 *   pricingOptions?: Array<{ label?: string; price?: string; durationHHmm?: string }>;
 * }} draft
 * @returns {string | null}
 */
export function validateNewServiceDraft({
  name,
  description,
  price,
  durationHHmm,
  pricingOptions,
}) {
  if (!String(name ?? '').trim()) return i18n.t('services.addServiceName');
  if (!String(description ?? '').trim()) {
    return i18n.t('services.addShortDescription');
  }
  if (!String(price ?? '').trim()) return i18n.t('services.addAPriceError');
  if (!String(durationHHmm ?? '').trim()) return i18n.t('services.chooseDuration');

  for (const option of pricingOptions ?? []) {
    const label = String(option?.label ?? '').trim();
    if (!label) return i18n.t('services.eachPriceNeedsName');
    if (!String(option?.price ?? '').trim()) {
      return i18n.t('services.addPriceFor', {
        label,
        defaultValue: 'Add a price for {{label}}.',
      });
    }
    if (!String(option?.durationHHmm ?? '').trim()) {
      return i18n.t('services.chooseDurationFor', {
        label,
        defaultValue: 'Choose how long {{label}} takes.',
      });
    }
  }

  return null;
}
