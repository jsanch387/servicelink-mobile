import { clampCadenceCount, normalizeCadenceInterval } from '../constants/planCadence';
import { priceOptionDraftToWrite } from './planPriceOptionsDraft';

/**
 * Map create/edit sheet draft → API write body.
 *
 * @param {object} draft
 * @param {string} draft.name
 * @param {string} [draft.description]
 * @param {number} [draft.visitDurationMinutes]
 * @param {Array<{ count?: number; interval?: string; priceCents?: number }>|null|undefined} draft.offeredSchedules
 * @param {'single' | 'options' | string} [draft.pricingMode]
 * @param {Array<object> | null | undefined} [draft.priceOptions]
 * @param {string | null | undefined} [businessId]
 * @returns {{
 *   name: string;
 *   description: string;
 *   visitDurationMinutes: number;
 *   cadenceOptions?: Array<{ intervalUnit: 'week' | 'month'; intervalCount: number; priceCents: number }>;
 *   priceOptions?: Array<{
 *     id?: string;
 *     name: string;
 *     visitDurationMinutes: number;
 *     prices: Array<{ intervalUnit: 'week' | 'month'; intervalCount: number; priceCents: number }>;
 *   }>;
 *   businessId?: string;
 * }}
 */
export function buildMembershipPlanWriteBody(draft, businessId) {
  const name = String(draft?.name ?? '').trim();
  const description = String(draft?.description ?? '').trim();
  const rawDuration = Math.round(Number(draft?.visitDurationMinutes)) || 60;
  const snapped = Math.round(rawDuration / 30) * 30;
  const visitDurationMinutes = Math.max(30, Math.min(630, snapped || 60));

  /** @type {Map<string, { name: string }>} */
  const seenNames = new Map();
  const named = [];
  if (draft?.pricingMode !== 'single') {
    for (const row of draft?.priceOptions ?? []) {
      const written = priceOptionDraftToWrite(row);
      if (!written) continue;
      const nameKey = written.name.toLowerCase();
      if (seenNames.has(nameKey)) continue;
      seenNames.set(nameKey, written);
      named.push(written);
    }
  }

  /** @type {Record<string, unknown>} */
  const body = {
    name,
    description,
    visitDurationMinutes,
  };

  if (named.length > 0) {
    body.visitDurationMinutes = named[0].visitDurationMinutes;
    body.priceOptions = named;
  } else {
    /** @type {Map<string, { intervalUnit: 'week' | 'month'; intervalCount: number; priceCents: number }>} */
    const byKey = new Map();
    for (const row of draft?.offeredSchedules ?? []) {
      const intervalUnit = normalizeCadenceInterval(row?.interval);
      const intervalCount = clampCadenceCount(row?.count, intervalUnit);
      const priceCents = Math.max(0, Math.round(Number(row?.priceCents)) || 0);
      if (priceCents <= 0) continue;
      const key = `${intervalUnit}:${intervalCount}`;
      byKey.set(key, { intervalUnit, intervalCount, priceCents });
    }
    body.cadenceOptions = [...byKey.values()];
  }

  const bid = String(businessId ?? '').trim();
  if (bid) body.businessId = bid;

  return /** @type {typeof body & { cadenceOptions: Array<{ intervalUnit: 'week' | 'month'; intervalCount: number; priceCents: number }> }} */ (
    body
  );
}

/**
 * Edit body for PATCH /api/memberships/plans/{planId}.
 * Keeps existing option ids. The shop comes from the session.
 * @param {Parameters<typeof buildMembershipPlanWriteBody>[0]} draft
 */
export function buildMembershipPlanEditBody(draft) {
  const body = buildMembershipPlanWriteBody(draft);
  delete body.businessId;
  return body;
}

/**
 * Create body for POST /api/memberships/plans.
 * The server assigns option and price ids, and the shop comes from the session.
 * @param {Parameters<typeof buildMembershipPlanWriteBody>[0]} draft
 */
export function buildMembershipPlanCreateBody(draft) {
  const body = buildMembershipPlanEditBody(draft);
  if (Array.isArray(body.priceOptions)) {
    body.priceOptions = body.priceOptions.map((option) => {
      const next = { ...option };
      delete next.id;
      return next;
    });
  }
  return body;
}
