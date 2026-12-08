import {
  DEFAULT_PLAN_CADENCE_KEY,
  PLAN_CADENCE_PRESETS,
  cadenceKeyFromParts,
  getPlanCadenceOption,
} from '../constants/planCadence';
import { createLocalOptionKey, priceOptionDraftToWrite } from './planPriceOptionsDraft';

const DEFAULT_DURATION_HHMM = '01:00';

function centsFromText(priceText) {
  const price = Number.parseFloat(String(priceText ?? '').trim());
  if (!Number.isFinite(price) || price <= 0) return null;
  return Math.round(price * 100);
}

function formatPriceText(cents) {
  const dollars = Math.max(0, Number(cents) || 0) / 100;
  if (!Number.isFinite(dollars) || dollars <= 0) return '';
  return Number.isInteger(dollars) ? String(dollars) : dollars.toFixed(2);
}

/**
 * @param {string} cadenceKey
 * @returns {{ count: number, interval: 'week' | 'month' } | null}
 */
export function partsForCadenceKey(cadenceKey) {
  const key = String(cadenceKey ?? '');
  const option = getPlanCadenceOption(key);
  if (!option) return null;
  if (option.key !== key && key !== DEFAULT_PLAN_CADENCE_KEY) return null;
  return {
    count: option.intervalCount,
    interval: option.interval === 'week' ? 'week' : 'month',
  };
}

function isAllowedCadenceKey(cadenceKey) {
  return PLAN_CADENCE_PRESETS.some((preset) => preset.key === cadenceKey);
}

/**
 * @param {string[]} [takenKeys]
 */
export function emptyPriceRow(takenKeys = []) {
  const taken = new Set(takenKeys);
  const open = PLAN_CADENCE_PRESETS.filter((row) => !taken.has(row.key));
  const preset =
    open.find((row) => row.key === DEFAULT_PLAN_CADENCE_KEY) ??
    open[0] ??
    PLAN_CADENCE_PRESETS.find((row) => row.key === DEFAULT_PLAN_CADENCE_KEY) ??
    PLAN_CADENCE_PRESETS[0];
  return {
    key: createLocalOptionKey(),
    cadenceKey: preset.key,
    priceText: '',
  };
}

/**
 * @param {Array<{ cadenceKey?: string, count?: number, interval?: string, intervalCount?: number, intervalUnit?: string, priceText?: string, priceCents?: number }> | null | undefined} schedules
 */
export function priceRowsFromSchedules(schedules) {
  const rows = (Array.isArray(schedules) ? schedules : [])
    .map((schedule) => {
      const count = schedule?.count ?? schedule?.intervalCount;
      const interval = schedule?.interval ?? schedule?.intervalUnit;
      const cadenceKey = String(schedule?.cadenceKey || cadenceKeyFromParts(count, interval));
      if (!partsForCadenceKey(cadenceKey)) return null;
      const fromText = centsFromText(schedule?.priceText);
      const direct = Math.round(Number(schedule?.priceCents));
      const amount = fromText ?? (Number.isFinite(direct) && direct > 0 ? direct : null);
      const typed = String(schedule?.priceText ?? '').trim();
      return {
        key: createLocalOptionKey(),
        cadenceKey,
        priceText: typed || (amount != null ? formatPriceText(amount) : ''),
      };
    })
    .filter(Boolean);
  return rows.length > 0 ? rows : [emptyPriceRow()];
}

/**
 * Filled rows only. Blank amounts are ignored.
 * @param {Array<{ cadenceKey?: string, priceText?: string }> | null | undefined} rows
 */
export function offersFromPriceRows(rows) {
  /** @type {Map<string, { count: number, interval: 'week' | 'month', priceCents: number }>} */
  const byKey = new Map();
  for (const row of rows ?? []) {
    const parts = partsForCadenceKey(row?.cadenceKey);
    const priceCents = centsFromText(row?.priceText);
    if (!parts || priceCents == null) continue;
    byKey.set(`${parts.interval}:${parts.count}`, {
      count: parts.count,
      interval: parts.interval,
      priceCents,
    });
  }
  return [...byKey.values()];
}

export function emptyOptionDraft() {
  return {
    key: createLocalOptionKey(),
    id: null,
    name: '',
    durationHHmm: DEFAULT_DURATION_HHMM,
    prices: [emptyPriceRow()],
  };
}

/**
 * @param {Array<{ key?: string, id?: string | null, name?: string, durationHHmm?: string, schedules?: unknown[] }> | null | undefined} drafts
 */
export function optionDraftsToForm(drafts) {
  const options = (Array.isArray(drafts) ? drafts : []).map((draft) => ({
    key: String(draft.key || createLocalOptionKey()),
    id: draft.id ?? null,
    name: String(draft.name ?? ''),
    durationHHmm: draft.durationHHmm || DEFAULT_DURATION_HHMM,
    prices: priceRowsFromSchedules(draft.schedules),
  }));
  return options.length > 0 ? options : [emptyOptionDraft()];
}

/**
 * @param {object | null | undefined} option
 */
export function optionDraftToWrite(option) {
  const schedules = (option?.prices ?? [])
    .map((row) => {
      const parts = partsForCadenceKey(row?.cadenceKey);
      if (!parts) return null;
      return { count: parts.count, interval: parts.interval, priceText: row.priceText };
    })
    .filter(Boolean);
  return priceOptionDraftToWrite({
    id: option?.id,
    name: option?.name,
    durationHHmm: option?.durationHHmm,
    schedules,
  });
}

function scheduleBlockReason(rows) {
  for (const row of rows ?? []) {
    if (centsFromText(row?.priceText) == null) continue;
    if (!isAllowedCadenceKey(row?.cadenceKey)) return 'That schedule is not available.';
  }
  return null;
}

/**
 * Why the save button stays off. Null when the form can be saved.
 * @param {{ name?: string, pricingMode?: string, priceRows?: unknown[], options?: unknown[] }} draft
 * @returns {string | null}
 */
export function subscriptionFormBlockReason(draft) {
  if (!String(draft?.name ?? '').trim()) return 'Name this subscription.';

  if (draft?.pricingMode === 'options') {
    const options = Array.isArray(draft.options) ? draft.options : [];

    for (const option of options) {
      const name = String(option?.name ?? '').trim();
      const prices = offersFromPriceRows(option?.prices);
      if (!name && prices.length === 0 && !scheduleBlockReason(option?.prices)) continue;
      const scheduleReason = scheduleBlockReason(option?.prices);
      if (scheduleReason) return scheduleReason;
      if (!name) return 'Name each option.';
      if (prices.length === 0) return `Add a price for ${name}.`;
    }

    const named = options.map((option) => optionDraftToWrite(option)).filter(Boolean);
    if (named.length === 0) return 'Add a name and a price for each option.';

    const seen = new Set();
    for (const option of named) {
      const key = option.name.toLowerCase();
      if (seen.has(key)) return `${option.name} is already used.`;
      seen.add(key);
    }
    return null;
  }

  const scheduleReason = scheduleBlockReason(draft?.priceRows);
  if (scheduleReason) return scheduleReason;
  if (offersFromPriceRows(draft?.priceRows).length === 0) return 'Enter a price.';
  return null;
}
