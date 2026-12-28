import {
  minutesToServiceDurationHHmm,
  serviceDurationHHmmToMinutes,
} from '../../../components/ui/durationTime';
import { i18n } from '../../../i18n';
import { clampCadenceCount, normalizeCadenceInterval } from '../constants/planCadence';
import { planSchedulesToEditorValue } from './planScheduleDraft';

const DEFAULT_DURATION_HHMM = '01:00';
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isMembershipOptionUuid(id) {
  return UUID_RE.test(String(id ?? '').trim());
}

export function createLocalOptionKey() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `opt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function durationHHmmFromMinutes(raw) {
  const mins = Math.max(0, Math.round(Number(raw)) || 0);
  if (mins <= 0) return DEFAULT_DURATION_HHMM;
  return minutesToServiceDurationHHmm(mins) || DEFAULT_DURATION_HHMM;
}

export function emptyPriceOptionDraft() {
  return {
    key: createLocalOptionKey(),
    id: null,
    name: '',
    durationHHmm: DEFAULT_DURATION_HHMM,
    schedules: [],
  };
}

function centsFromSchedule(schedule) {
  const direct = Math.round(Number(schedule?.priceCents));
  if (Number.isFinite(direct) && direct > 0) return direct;
  const price = Number.parseFloat(String(schedule?.priceText ?? '').trim());
  if (!Number.isFinite(price) || price <= 0) return null;
  return Math.round(price * 100);
}

/**
 * @param {{ key?: string; name?: string; durationHHmm?: string; schedules?: unknown[] } | null | undefined} draft
 * @param {Array<{ key?: string; name?: string }> | null | undefined} others
 * @returns {{ field: 'name' | 'duration' | 'prices'; message: string } | null}
 */
export function priceOptionDraftIssue(draft, others) {
  const name = String(draft?.name ?? '').trim();
  if (!name) {
    return {
      field: 'name',
      message: i18n.t('subscriptions.nameThisOption', { defaultValue: 'Name this option.' }),
    };
  }
  const clash = (Array.isArray(others) ? others : []).some(
    (row) =>
      row?.key !== draft?.key &&
      String(row?.name ?? '')
        .trim()
        .toLowerCase() === name.toLowerCase(),
  );
  if (clash) {
    return {
      field: 'name',
      message: i18n.t('subscriptions.alreadyAnOption', {
        name,
        defaultValue: `${name} is already an option.`,
      }),
    };
  }
  if (!(serviceDurationHHmmToMinutes(draft?.durationHHmm) > 0)) {
    return {
      field: 'duration',
      message: i18n.t('subscriptions.chooseVisitLength', {
        defaultValue: 'Choose a visit length.',
      }),
    };
  }
  const priced = (Array.isArray(draft?.schedules) ? draft.schedules : []).filter(
    (row) => centsFromSchedule(row) != null,
  );
  if (priced.length === 0) {
    return {
      field: 'prices',
      message: i18n.t('subscriptions.addAtLeastOnePrice', {
        defaultValue: 'Add at least one price.',
      }),
    };
  }
  return null;
}

/**
 * @param {{ priceOptions?: Array<Record<string, unknown>> } | null | undefined} plan
 */
export function priceOptionDraftsFromPlan(plan) {
  const options = Array.isArray(plan?.priceOptions) ? plan.priceOptions : [];
  return options
    .filter((option) => String(option?.name ?? '').trim())
    .map((option) => ({
      key: String(option.id || createLocalOptionKey()),
      id: isMembershipOptionUuid(option.id) ? String(option.id) : null,
      name: String(option.name ?? ''),
      durationHHmm: durationHHmmFromMinutes(option.visitDurationMinutes),
      schedules: planSchedulesToEditorValue(option.prices),
    }));
}

function pushPrice(byKey, interval, count, priceCents) {
  const unit = normalizeCadenceInterval(interval);
  const intervalCount = clampCadenceCount(count, unit);
  const cents = Math.max(0, Math.round(Number(priceCents)) || 0);
  if (cents <= 0) return;
  byKey.set(`${unit}:${intervalCount}`, {
    intervalUnit: unit,
    intervalCount,
    priceCents: cents,
  });
}

/**
 * Editor draft or API-shaped option → write row. Null when name or prices are missing.
 * @param {object | null | undefined} draft
 */
export function priceOptionDraftToWrite(draft) {
  const name = String(draft?.name ?? '').trim();
  if (!name) return null;

  /** @type {Map<string, { intervalUnit: 'week' | 'month'; intervalCount: number; priceCents: number }>} */
  const byKey = new Map();
  for (const row of draft?.schedules ?? []) {
    pushPrice(byKey, row?.interval, row?.count, centsFromSchedule(row));
  }
  for (const row of draft?.prices ?? []) {
    pushPrice(
      byKey,
      row?.intervalUnit ?? row?.interval,
      row?.intervalCount ?? row?.count,
      row?.priceCents,
    );
  }
  const prices = [...byKey.values()];
  if (prices.length === 0) return null;

  const fromHHmm = serviceDurationHHmmToMinutes(draft?.durationHHmm);
  const raw = fromHHmm > 0 ? fromHHmm : Math.round(Number(draft?.visitDurationMinutes)) || 60;
  const snapped = Math.round(raw / 30) * 30;
  const visitDurationMinutes = Math.max(30, Math.min(630, snapped || 60));

  /** @type {{ id?: string; name: string; visitDurationMinutes: number; prices: typeof prices }} */
  const out = { name, visitDurationMinutes, prices };
  if (isMembershipOptionUuid(draft?.id)) out.id = String(draft.id);
  return out;
}
