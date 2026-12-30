import { BOOKING_ACTION } from '../../constants/jobStatus';
import { parseAddonLineItemsFromBooking } from './parseAddonLineItemsFromBooking';
import { parseJobDetailsFromBooking } from './parseJobDetailsFromBooking';
import { i18n } from '../../../../i18n';

/**
 * @typedef {object} CompleteVisitCheckoutState
 * @property {Array<{ label: string; amount: number; kind?: 'fee' | 'discount' }>} sessionFees — dollar amounts from the payment sheet. Discounts stay negative here.
 * @property {{
 *   method: string;
 *   amount: number;
 *   stripePaymentIntentId?: string | null;
 * } | null} sessionPayment — in-person or tap-to-pay collection; omit when paid in full online
 * @property {number} [tipCents] Customer tip in cents. The collected payment includes this amount. Not a fee line.
 */

/**
 * @typedef {object} JobCompletedRequestBody
 * @property {'job_completed'} action
 * @property {Array<{ kind: 'fee' | 'discount'; label: string; amountCents: number }>} [sessionFees]
 * @property {{
 *   method: string;
 *   amountCents: number;
 *   stripePaymentIntentId?: string;
 * } | undefined} [sessionPayment]
 * @property {number} [tipCents]
 */

/**
 * @param {number} amount
 * @returns {number}
 */
export function dollarsToCents(amount) {
  const n = Number(amount);
  if (!Number.isFinite(n)) {
    return 0;
  }
  return Math.round(n * 100);
}

/**
 * A discount is explicit `kind`, or a negative sheet amount. Omitted kind on a positive amount stays a fee.
 *
 * @param {unknown} kind
 * @param {number} signedCents
 * @returns {'fee' | 'discount'}
 */
export function resolveSessionLineKind(kind, signedCents) {
  const raw = String(kind ?? '')
    .trim()
    .toLowerCase();
  if (raw === 'discount') {
    return 'discount';
  }
  if (raw === 'fee') {
    return 'fee';
  }
  return signedCents < 0 ? 'discount' : 'fee';
}

/**
 * Payment-sheet adjustments become `{ kind, label, amountCents }` with amountCents always positive.
 *
 * @param {Array<{ label: string; amount: number; kind?: string }>} sessionFees
 * @returns {Array<{ kind: 'fee' | 'discount'; label: string; amountCents: number }>}
 */
export function mapSessionFeesToCents(sessionFees) {
  return (sessionFees ?? [])
    .map((fee, index) => {
      const signedCents = dollarsToCents(fee?.amount);
      const amountCents = Math.abs(signedCents);
      if (amountCents === 0) {
        return null;
      }
      const kind = resolveSessionLineKind(fee?.kind, signedCents);
      return {
        kind,
        label:
          String(fee?.label ?? '').trim() ||
          `${kind === 'discount' ? 'Discount' : 'Fee'} ${index + 1}`,
        amountCents,
      };
    })
    .filter((fee) => fee != null);
}

/**
 * @param {CompleteVisitCheckoutState['sessionPayment']} sessionPayment
 * @returns {JobCompletedRequestBody['sessionPayment'] | undefined}
 */
export function mapSessionPaymentToCents(sessionPayment) {
  if (!sessionPayment || sessionPayment.amount <= 0) {
    return undefined;
  }

  const method = String(sessionPayment.method ?? '').trim();
  if (!method) {
    return undefined;
  }

  if (method === 'tap_to_pay' && !sessionPayment.stripePaymentIntentId?.trim()) {
    throw new Error(i18n.t('errors.tapToPayNotReady'));
  }

  /** @type {NonNullable<JobCompletedRequestBody['sessionPayment']>} */
  const mapped = {
    method,
    amountCents: Math.max(0, dollarsToCents(sessionPayment.amount)),
  };

  const intentId = sessionPayment.stripePaymentIntentId?.trim();
  if (intentId) {
    mapped.stripePaymentIntentId = intentId;
  }

  return mapped;
}

/**
 * Maps complete-visit checkout state to the `job_completed` actions API body.
 *
 * @param {CompleteVisitCheckoutState} checkout
 * @returns {JobCompletedRequestBody}
 */
export function buildJobCompletedPayload(checkout) {
  const sessionFees = mapSessionFeesToCents(checkout.sessionFees);
  const sessionPayment = mapSessionPaymentToCents(checkout.sessionPayment);

  /** @type {JobCompletedRequestBody} */
  const body = { action: BOOKING_ACTION.JOB_COMPLETED };

  if (sessionFees.length > 0) {
    body.sessionFees = sessionFees;
  }
  if (sessionPayment) {
    body.sessionPayment = sessionPayment;
  }
  const tipCents = Math.max(0, Math.round(Number(checkout.tipCents) || 0));
  if (tipCents > 0 && sessionPayment) {
    body.tipCents = tipCents;
  }

  return body;
}

/**
 * @param {number} tapToPayAmount
 * @param {{ method: string; amount: number } | null} inPersonPayment
 * @param {string | null | undefined} stripePaymentIntentId
 * @returns {CompleteVisitCheckoutState['sessionPayment']}
 */
export function resolveCompleteVisitSessionPayment(
  tapToPayAmount,
  inPersonPayment,
  stripePaymentIntentId,
) {
  if (tapToPayAmount > 0) {
    return {
      method: 'tap_to_pay',
      amount: tapToPayAmount,
      stripePaymentIntentId: stripePaymentIntentId ?? null,
    };
  }

  if (inPersonPayment && inPersonPayment.amount > 0) {
    return {
      method: inPersonPayment.method,
      amount: inPersonPayment.amount,
      stripePaymentIntentId: null,
    };
  }

  return null;
}

/**
 * @param {{
 *   adjustments: Array<{ label: string; amount: number; kind?: 'fee' | 'discount' }>;
 *   tapToPayAmount: number;
 *   inPersonPayment: { method: string; amount: number } | null;
 *   stripePaymentIntentId?: string | null;
 *   tipCents?: number;
 * }} sheetState
 * @returns {CompleteVisitCheckoutState}
 */
export function buildCompleteVisitCheckoutFromSheetState(sheetState) {
  return {
    sessionFees: sheetState.adjustments.map((item) => ({
      label: item.label,
      amount: item.amount,
      kind: resolveSessionLineKind(item.kind, dollarsToCents(item.amount)),
    })),
    sessionPayment: resolveCompleteVisitSessionPayment(
      sheetState.tapToPayAmount,
      sheetState.inPersonPayment,
      sheetState.stripePaymentIntentId,
    ),
    tipCents: Math.max(0, Math.round(Number(sheetState.tipCents) || 0)),
  };
}

/**
 * Prefer `job_details` services + add-ons. When jobs exist but every
 * `selectedAddOns` is empty, fall back to top-level `addon_details`
 * (legacy single-job edits that only wrote that column).
 *
 * @param {{
 *   servicePriceCents?: number;
 *   addonDetails?: unknown;
 *   jobDetails?: unknown;
 * }} params
 * @returns {{ serviceCents: number; addonCents: number }}
 */
export function resolveVisitServiceAndAddonCents({ servicePriceCents, addonDetails, jobDetails }) {
  const parsedJobs = parseJobDetailsFromBooking(jobDetails);
  if (parsedJobs.length > 0) {
    const serviceCents = parsedJobs.reduce((sum, job) => sum + dollarsToCents(job.servicePrice), 0);
    let addonCents = parsedJobs.reduce(
      (sum, job) =>
        sum + job.addOns.reduce((addonSum, addon) => addonSum + dollarsToCents(addon.price), 0),
      0,
    );
    if (addonCents === 0) {
      addonCents = parseAddonLineItemsFromBooking(addonDetails).reduce(
        (sum, item) => sum + Math.max(0, dollarsToCents(item.price)),
        0,
      );
    }
    return { serviceCents, addonCents };
  }

  return {
    serviceCents: Math.max(0, Number(servicePriceCents) || 0),
    addonCents: parseAddonLineItemsFromBooking(addonDetails).reduce(
      (sum, item) => sum + Math.max(0, dollarsToCents(item.price)),
      0,
    ),
  };
}

/**
 * Server-side amount-due check (cents). Matches Phase 1 handler math for single-job;
 * when `jobDetails` is present, sums every job (mobile Complete sheet source of truth).
 *
 * @param {{
 *   servicePriceCents: number;
 *   addonDetails: unknown;
 *   sessionFees: Array<{ amountCents: number; kind?: 'fee' | 'discount' }>;
 *   paidOnlineCents: number;
 *   sessionPaymentAmountCents: number;
 *   discountCents?: number;
 *   jobDetails?: unknown;
 * }} params
 * @returns {number}
 */
export function computeCompleteVisitAmountDueCents({
  servicePriceCents,
  addonDetails,
  sessionFees,
  paidOnlineCents,
  sessionPaymentAmountCents,
  discountCents = 0,
  jobDetails,
}) {
  const { serviceCents, addonCents } = resolveVisitServiceAndAddonCents({
    servicePriceCents,
    addonDetails,
    jobDetails,
  });
  const feesCents = (sessionFees ?? []).reduce((sum, fee) => {
    const cents = Math.round(Number(fee.amountCents)) || 0;
    const kind = resolveSessionLineKind(fee.kind, cents);
    return sum + (kind === 'discount' ? -Math.abs(cents) : cents);
  }, 0);
  const discount = Math.max(0, Math.round(Number(discountCents) || 0));
  const paidOnline = Math.max(0, Number(paidOnlineCents) || 0);
  const sessionPaid = Math.max(0, Number(sessionPaymentAmountCents) || 0);
  const subtotal = Math.max(0, serviceCents + addonCents - discount) + feesCents;
  return Math.max(0, subtotal - paidOnline - sessionPaid);
}

/**
 * Mock tap-to-pay settles UI amount due but cannot submit until Stripe intent exists (Phase 2).
 *
 * @param {{
 *   tapToPayAmount: number;
 *   stripePaymentIntentId?: string | null;
 *   isDesignPreview?: boolean;
 * }} params
 * @returns {boolean}
 */
export function canSubmitJobCompletedCheckout({
  tapToPayAmount,
  stripePaymentIntentId,
  isDesignPreview = false,
}) {
  if (isDesignPreview) {
    return true;
  }
  if (tapToPayAmount > 0 && !stripePaymentIntentId?.trim()) {
    return false;
  }
  return true;
}
