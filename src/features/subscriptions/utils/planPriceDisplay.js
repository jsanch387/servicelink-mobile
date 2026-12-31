import { i18n } from '../../../i18n';
import { formatPlanPriceCents } from '../constants/planCadence';

/**
 * Short suffix next to a single price, e.g. "/mo", "/2wk", "/3mo".
 * @param {number} count
 * @param {string} interval
 */
export function formatCadencePriceSuffix(count, interval) {
  const raw = String(interval ?? '')
    .trim()
    .toLowerCase();
  const n = Math.max(1, Math.round(Number(count)) || 1);
  if (raw === 'year') {
    return n === 1
      ? i18n.t('subscriptions.suffixYear', { defaultValue: '/yr' })
      : i18n.t('subscriptions.suffixYears', { n, defaultValue: `/${n}yr` });
  }
  if (raw === 'week') {
    return n === 1
      ? i18n.t('subscriptions.suffixWeek', { defaultValue: '/wk' })
      : i18n.t('subscriptions.suffixWeeks', { n, defaultValue: `/${n}wk` });
  }
  return n === 1
    ? i18n.t('subscriptions.suffixMonth', { defaultValue: '/mo' })
    : i18n.t('subscriptions.suffixMonths', { n, defaultValue: `/${n}mo` });
}

/**
 * Owner-facing schedule name. Matches the schedules the API accepts.
 * @param {number} count
 * @param {string} interval
 */
export function formatPlanScheduleLabel(count, interval) {
  const raw = String(interval ?? '')
    .trim()
    .toLowerCase();
  const n = Math.max(1, Math.round(Number(count)) || 1);
  if (raw === 'week' && n === 1) return i18n.t('subscriptions.weekly');
  if (raw === 'week' && n === 2) {
    return i18n.t('subscriptions.everyCountUnit', {
      count: 2,
      unit: i18n.t('subscriptions.weeksUnit'),
      defaultValue: 'Every 2 weeks',
    });
  }
  if (raw === 'month' && n === 1) return i18n.t('subscriptions.monthly');
  if (raw === 'month' && n === 3) return i18n.t('subscriptions.every3Months');
  if (raw === 'month' && n === 6) return i18n.t('subscriptions.every6Months');
  if (raw === 'year' && n === 1) {
    return i18n.t('subscriptions.yearly', { defaultValue: 'Yearly' });
  }
  if (raw === 'week') {
    return n === 1
      ? i18n.t('subscriptions.weekly')
      : i18n.t('subscriptions.everyCountUnit', {
          count: n,
          unit: i18n.t('subscriptions.weeksUnit'),
          defaultValue: `Every ${n} weeks`,
        });
  }
  return n === 1
    ? i18n.t('subscriptions.monthly')
    : i18n.t('subscriptions.everyCountUnit', {
        count: n,
        unit: i18n.t('subscriptions.monthsUnit'),
        defaultValue: `Every ${n} months`,
      });
}

function priceIdentity(row) {
  const id = String(row?.id ?? '').trim();
  if (id) return id;
  const count = Number(row?.count ?? row?.intervalCount) || 1;
  const interval = row?.interval ?? row?.intervalUnit ?? 'month';
  return `${interval}:${count}:${row?.priceCents}:${row?.priceOptionId ?? ''}`;
}

/**
 * Every billable price on a plan. Named options win when they exist;
 * one-price plans use cadence / offered schedules. Deduped by price id.
 * @param {object | null | undefined} plan
 */
export function collectPlanBillablePrices(plan) {
  /** @type {Map<string, object>} */
  const byId = new Map();
  const push = (row) => {
    if (!row || typeof row !== 'object') return;
    const cents = Number(row.priceCents);
    if (!Number.isFinite(cents) || cents <= 0) return;
    const key = priceIdentity(row);
    if (!byId.has(key)) byId.set(key, row);
  };

  const named = Array.isArray(plan?.priceOptions) ? plan.priceOptions : [];
  if (named.length > 0) {
    for (const option of named) {
      for (const row of option?.prices ?? []) push(row);
    }
    return [...byId.values()];
  }

  for (const row of plan?.offeredSchedules ?? []) push(row);
  for (const row of plan?.cadenceOptions ?? []) push(row);
  return [...byId.values()];
}

/**
 * Hub sticker. One price includes the cadence suffix. Several prices say
 * "From" and the lowest amount, with no suffix.
 * @param {Array<{ priceCents?: number; count?: number; intervalCount?: number; interval?: string; intervalUnit?: string }> | null | undefined} prices
 * @returns {{ multiple: boolean; prefix: string | null; amount: string; suffix: string } | null}
 */
export function planPriceSticker(prices) {
  const rows = (Array.isArray(prices) ? prices : [])
    .map((row) => ({
      priceCents: Number(row?.priceCents),
      count: Number(row?.count ?? row?.intervalCount) || 1,
      interval: row?.interval ?? row?.intervalUnit ?? 'month',
    }))
    .filter((row) => Number.isFinite(row.priceCents) && row.priceCents > 0);
  if (rows.length === 0) return null;

  const lowest = rows.reduce((best, row) => (row.priceCents < best.priceCents ? row : best));
  const multiple = rows.length > 1;
  return {
    multiple,
    prefix: multiple ? i18n.t('subscriptions.from', { defaultValue: 'From' }) : null,
    amount: formatPlanPriceCents(lowest.priceCents),
    suffix: multiple ? '' : formatCadencePriceSuffix(lowest.count, lowest.interval),
  };
}
