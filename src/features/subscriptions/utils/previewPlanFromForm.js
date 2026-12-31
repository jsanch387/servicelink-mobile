import { serviceDurationHHmmToMinutes } from '../../../components/ui/durationTime';
import { i18n } from '../../../i18n';
import { cadenceKeyFromParts } from '../constants/planCadence';
import { createLocalOptionKey } from './planPriceOptionsDraft';
import { offersFromPriceRows, optionDraftToWrite } from './planFormDraft';
import { formatPlanScheduleLabel } from './planPriceDisplay';

/**
 * @param {{ count: number, interval: string, priceCents: number }} parts
 * @param {string | null} priceOptionId
 */
function previewPrice(parts, priceOptionId) {
  const count = Math.max(1, Math.round(Number(parts.count)) || 1);
  const interval = parts.interval === 'week' ? 'week' : 'month';
  return {
    id: `local-price-${createLocalOptionKey()}`,
    intervalUnit: interval,
    intervalCount: count,
    priceCents: Math.max(0, Math.round(Number(parts.priceCents)) || 0),
    isDefault: false,
    currency: 'usd',
    cadenceKey: cadenceKeyFromParts(count, interval),
    count,
    interval,
    label: formatPlanScheduleLabel(count, interval),
    priceOptionId,
  };
}

/**
 * Form state → the plan shape the hub card and detail screen already read.
 * Nothing is sent to the server.
 *
 * @param {object} draft
 * @param {string} [draft.id]
 * @param {string} [draft.name]
 * @param {string} [draft.description]
 * @param {string} [draft.durationHHmm]
 * @param {'single' | 'options' | string} [draft.pricingMode]
 * @param {unknown[]} [draft.priceRows]
 * @param {unknown[]} [draft.options]
 */
export function previewPlanFromForm(draft) {
  const id = String(draft?.id ?? '').trim() || `local-plan-${createLocalOptionKey()}`;
  const useOptions = draft?.pricingMode === 'options';
  const named = useOptions
    ? (Array.isArray(draft.options) ? draft.options : []).map(optionDraftToWrite).filter(Boolean)
    : [];

  const priceOptions = named.map((option, index) => {
    const optionId = option.id || `local-option-${createLocalOptionKey()}`;
    return {
      id: optionId,
      name: option.name,
      visitDurationMinutes: option.visitDurationMinutes,
      sortOrder: index,
      prices: option.prices.map((price) =>
        previewPrice(
          {
            count: price.intervalCount,
            interval: price.intervalUnit,
            priceCents: price.priceCents,
          },
          optionId,
        ),
      ),
    };
  });

  const onePrice = useOptions
    ? []
    : offersFromPriceRows(draft?.priceRows).map((row) => previewPrice(row, null));

  const billable =
    priceOptions.length > 0 ? priceOptions.flatMap((option) => option.prices) : onePrice;
  const lowest = [...billable].sort((a, b) => a.priceCents - b.priceCents)[0] ?? null;
  const fromForm = serviceDurationHHmmToMinutes(draft?.durationHHmm);
  const visitDurationMinutes =
    priceOptions[0]?.visitDurationMinutes || (fromForm > 0 ? fromForm : 60);

  return {
    id,
    name:
      String(draft?.name ?? '').trim() ||
      i18n.t('subscriptions.fallbackName', { defaultValue: 'Subscription' }),
    description: String(draft?.description ?? '').trim(),
    visitDurationMinutes,
    isPublished: true,
    sortOrder: 0,
    createdAt: new Date().toISOString(),
    deletedAt: null,
    offeredSchedules: billable,
    cadenceOptions: onePrice,
    priceOptions,
    priceCents: lowest?.priceCents ?? 0,
    interval: lowest?.interval ?? 'month',
    subscriberCount: 0,
    activeSubscriberCount: 0,
    localPreview: true,
  };
}
