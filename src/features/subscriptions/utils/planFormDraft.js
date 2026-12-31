import { normalizeServiceDurationHHmm } from '../../../components/ui/durationTime';
import { i18n } from '../../../i18n';
import {
  DEFAULT_PLAN_CADENCE_KEY,
  PLAN_CADENCE_PRESETS,
  cadenceKeyFromParts,
  formatPlanPriceCents,
  getPlanCadenceOption,
} from '../constants/planCadence';
import { formatPlanScheduleLabel } from './planPriceDisplay';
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
    if (!isAllowedCadenceKey(row?.cadenceKey)) {
      return i18n.t('subscriptions.scheduleNotAvailable', {
        defaultValue: 'That schedule is not available.',
      });
    }
  }
  return null;
}

/** Why a one-price editor cannot be finished. Null when it has a real price. */
export function singlePriceBlockReason(priceRows) {
  const scheduleReason = scheduleBlockReason(priceRows);
  if (scheduleReason) return scheduleReason;
  if (offersFromPriceRows(priceRows).length === 0) {
    return i18n.t('subscriptions.addPriceToContinue', {
      defaultValue: 'Add a price to continue.',
    });
  }
  return null;
}

/**
 * Why the save button stays off. Null when the form can be saved.
 * @param {{ name?: string, pricingMode?: string, priceRows?: unknown[], options?: unknown[] }} draft
 * @returns {string | null}
 */
export function subscriptionFormBlockReason(draft) {
  if (!String(draft?.name ?? '').trim()) {
    return i18n.t('subscriptions.addNameToContinue', {
      defaultValue: 'Add a name to continue.',
    });
  }
  if (!String(draft?.description ?? '').trim()) {
    return i18n.t('subscriptions.addDescriptionToContinue', {
      defaultValue: 'Add a description to continue.',
    });
  }
  if (draft?.pricingMode !== 'single' && draft?.pricingMode !== 'options') {
    return i18n.t('subscriptions.chooseHowCustomersPay', {
      defaultValue: 'Choose how customers pay.',
    });
  }

  if (draft?.pricingMode === 'options') {
    const options = Array.isArray(draft.options) ? draft.options : [];

    for (const option of options) {
      const name = String(option?.name ?? '').trim();
      const prices = offersFromPriceRows(option?.prices);
      if (!name && prices.length === 0 && !scheduleBlockReason(option?.prices)) continue;
      const scheduleReason = scheduleBlockReason(option?.prices);
      if (scheduleReason) return scheduleReason;
      if (!name) {
        return i18n.t('subscriptions.addNameToContinue', {
          defaultValue: 'Add a name to continue.',
        });
      }
      if (prices.length === 0) {
        return i18n.t('subscriptions.addPriceForName', {
          name,
          defaultValue: `Add a price for ${name}.`,
        });
      }
    }

    const named = options.map((option) => optionDraftToWrite(option)).filter(Boolean);
    if (named.length === 0) {
      return i18n.t('subscriptions.addOptionToContinue', {
        defaultValue: 'Add an option to continue.',
      });
    }

    const seen = new Set();
    for (const option of named) {
      const key = option.name.toLowerCase();
      if (seen.has(key)) {
        return i18n.t('subscriptions.nameAlreadyUsed', {
          name: option.name,
          defaultValue: `${option.name} is already used.`,
        });
      }
      seen.add(key);
    }
    return null;
  }

  return singlePriceBlockReason(draft?.priceRows);
}

/**
 * Short visit length for the plan form, e.g. "1 hr", "1.5 hrs".
 * @param {string | null | undefined} hhmm
 */
export function formatVisitLengthLabel(hhmm) {
  const normalized = normalizeServiceDurationHHmm(hhmm) || DEFAULT_DURATION_HHMM;
  const [hours, minutes] = normalized.split(':');
  const hour = parseInt(hours, 10) || 0;
  if (minutes === '30') {
    if (hour === 0) {
      return i18n.t('subscriptions.durationMin', { n: 30, defaultValue: '30 min' });
    }
    return i18n.t('subscriptions.durationHalfHrs', {
      n: hour,
      defaultValue: `${hour}.5 hrs`,
    });
  }
  return hour === 1
    ? i18n.t('subscriptions.durationHr', { n: 1, defaultValue: '1 hr' })
    : i18n.t('subscriptions.durationHrs', { n: hour, defaultValue: `${hour} hrs` });
}

/**
 * Right side of an option row. Several prices use "From" and the lowest amount.
 * @param {Array<{ cadenceKey?: string, priceText?: string }> | null | undefined} rows
 * @returns {{ prefix: string | null, amount: string, detail: string } | null}
 */
export function optionPriceSummary(rows) {
  const priced = offersFromPriceRows(rows);
  if (priced.length === 0) return null;
  const lowest = priced.reduce((best, row) => (row.priceCents < best.priceCents ? row : best));
  if (priced.length === 1) {
    return {
      prefix: null,
      amount: formatPlanPriceCents(lowest.priceCents),
      detail: formatPlanScheduleLabel(lowest.count, lowest.interval),
    };
  }
  return {
    prefix: i18n.t('subscriptions.from', { defaultValue: 'From' }),
    amount: formatPlanPriceCents(lowest.priceCents),
    detail: i18n.t('subscriptions.scheduleCount_other', {
      count: priced.length,
      defaultValue: '{{count}} schedules',
    }),
  };
}

/**
 * Why Done stays off on the option sheet.
 * @param {object | null | undefined} option
 * @param {Array<{ key?: string, name?: string }> | null | undefined} others
 * @returns {string | null}
 */
export function optionSheetBlockReason(option, others) {
  const name = String(option?.name ?? '').trim();
  if (!name) {
    return i18n.t('subscriptions.addNameToContinue', {
      defaultValue: 'Add a name to continue.',
    });
  }
  const scheduleReason = scheduleBlockReason(option?.prices);
  if (scheduleReason) return scheduleReason;
  const clash = (Array.isArray(others) ? others : []).some(
    (row) =>
      row?.key !== option?.key &&
      String(row?.name ?? '')
        .trim()
        .toLowerCase() === name.toLowerCase(),
  );
  if (clash) {
    return i18n.t('subscriptions.nameAlreadyUsed', {
      name,
      defaultValue: `${name} is already used.`,
    });
  }
  if (offersFromPriceRows(option?.prices).length === 0) {
    return i18n.t('subscriptions.addPriceToContinue', {
      defaultValue: 'Add a price to continue.',
    });
  }
  return null;
}
