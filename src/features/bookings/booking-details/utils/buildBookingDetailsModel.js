import { appDateLocale, i18n } from '../../../../i18n';
import { formatTaxLineLabel } from '../../../payments/utils/taxRateModel';
import { resolveBookingTaxCents } from '../../utils/resolveBookingPaymentTotals';
import { parseBookingStartLocalMs } from '../../../home/utils/bookingStart';
import { formatLocationCardLines } from '../../create-appointment/utils/formatAppointmentAddress';
import { formatPhoneWithCountryCode } from '../../../../utils/phone';
import { splitBookingServiceName } from '../../../../utils/splitBookingServiceName';
import { parseJobDetailsFromBooking } from './parseJobDetailsFromBooking';
import { resolveBookingDiscount } from './resolveBookingDiscount';
import { resolveBookingSessionFees } from './resolveBookingSessionFees';
import { resolveSessionPaymentForDisplay } from './resolveSessionPaymentForDisplay';
import { getSessionPaymentMethodLabel } from './sessionPaymentDisplay';
import { formatHeadlineDate, formatTimeRange } from './formatBookingScheduleHeadline';
import {
  formatActualDurationCompact,
  readActualDurationSeconds,
} from '../../utils/formatActualDuration';

function formatMoney(amount) {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat(appDateLocale(i18n.language), {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(safe);
}

/**
 * @param {number} cents
 * @param {string} [currencyLower] lowercase ISO 4217 from `booking_payments.currency`
 */
function formatMoneyFromCents(cents, currencyLower = 'usd') {
  const safe = Math.max(0, Math.round(Number(cents) || 0));
  const code =
    String(currencyLower ?? 'usd')
      .trim()
      .toUpperCase() || 'USD';
  try {
    return new Intl.NumberFormat(appDateLocale(i18n.language), {
      style: 'currency',
      currency: code,
      maximumFractionDigits: 2,
    }).format(safe / 100);
  } catch {
    return new Intl.NumberFormat(appDateLocale(i18n.language), {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(safe / 100);
  }
}

function clean(value, fallback = i18n.t('common.notProvided')) {
  const str = typeof value === 'string' ? value.trim() : '';
  return str || fallback;
}

function formatHourLabel(hours) {
  return i18n.t(hours === 1 ? 'common.durationHr_one' : 'common.durationHr_other', {
    count: hours,
  });
}

function formatDuration(minutesValue) {
  const minutes = Number(minutesValue);
  if (!Number.isFinite(minutes) || minutes <= 0) {
    return i18n.t('bookings.durationNotSet');
  }
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) {
    return i18n.t('common.durationMin', { count: mins });
  }
  if (mins === 0) {
    return formatHourLabel(hrs);
  }
  return i18n.t(hrs === 1 ? 'common.durationHrMin_one' : 'common.durationHrMin_other', {
    count: hrs,
    minutes: mins,
  });
}

function formatMoneyOrFallback(amount, fallback = i18n.t('bookings.edit.notSet')) {
  if (!Number.isFinite(amount)) {
    return fallback;
  }
  return formatMoney(amount);
}

function safeJsonParse(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function numberOrZero(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Accepts camelCase (merged API / client) or snake_case (raw Supabase embed).
 *
 * @param {Record<string, unknown> | null | undefined} raw
 */
function normalizeBookingPaymentSummary(raw) {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const p = /** @type {Record<string, unknown>} */ (raw);
  const read = (camel, snake) => p[camel] ?? p[snake];
  const curRaw = read('currency', 'currency');
  const cur = typeof curRaw === 'string' && curRaw.trim() ? curRaw.trim().toLowerCase() : 'usd';
  return {
    paymentStatus: String(read('paymentStatus', 'payment_status') ?? 'not_required'),
    paymentMethodSelected: String(
      read('paymentMethodSelected', 'payment_method_selected') ?? 'none',
    ),
    currency: cur,
    totalAmountCents: Math.max(0, Number(read('totalAmountCents', 'total_amount_cents') ?? 0) || 0),
    paidOnlineAmountCents: Math.max(
      0,
      Number(read('paidOnlineAmountCents', 'paid_online_amount_cents') ?? 0) || 0,
    ),
    requiredOnlineAmountCents: Math.max(
      0,
      Number(read('requiredOnlineAmountCents', 'required_online_amount_cents') ?? 0) || 0,
    ),
    remainingAmountCents: Math.max(
      0,
      Number(read('remainingAmountCents', 'remaining_amount_cents') ?? 0) || 0,
    ),
    sessionFeesTotalCents: Math.max(
      0,
      Number(read('sessionFeesTotalCents', 'session_fees_total_cents') ?? 0) || 0,
    ),
    sessionDiscountsTotalCents: Math.max(
      0,
      Number(read('sessionDiscountsTotalCents', 'session_discounts_total_cents') ?? 0) || 0,
    ),
    tipCents: Math.max(0, Number(read('tipCents', 'tip_cents') ?? 0) || 0),
    taxCents: Math.max(0, Math.round(Number(read('taxCents', 'tax_cents') ?? 0) || 0)),
    taxRateBps: (() => {
      const n = Math.round(Number(read('taxRateBps', 'tax_rate_bps')));
      return Number.isFinite(n) && n >= 1 ? n : null;
    })(),
    sessionPaymentMethod:
      typeof read('sessionPaymentMethod', 'session_payment_method') === 'string'
        ? read('sessionPaymentMethod', 'session_payment_method')
        : null,
    sessionPaymentAmountCents: Math.max(
      0,
      Number(read('sessionPaymentAmountCents', 'session_payment_amount_cents') ?? 0) || 0,
    ),
    sessionPaymentStripeIntentId:
      typeof read('sessionPaymentStripeIntentId', 'session_payment_stripe_payment_intent_id') ===
      'string'
        ? read('sessionPaymentStripeIntentId', 'session_payment_stripe_payment_intent_id')
        : null,
    depositResolution: (() => {
      const value = String(read('depositResolution', 'deposit_resolution') ?? '')
        .trim()
        .toLowerCase();
      return value === 'refunded' || value === 'kept' ? value : null;
    })(),
    refundStatus: (() => {
      const value = String(read('refundStatus', 'refund_status') ?? '')
        .trim()
        .toLowerCase();
      return value === 'pending' || value === 'succeeded' || value === 'failed' ? value : null;
    })(),
    refundedAmountCents: Math.max(
      0,
      Number(read('refundedAmountCents', 'refunded_amount_cents') ?? 0) || 0,
    ),
  };
}

/**
 * @typedef {{
 *   visible: boolean;
 *   variant: 'pay_in_person' | 'deposit' | 'deposit_due' | 'paid_full' | 'session_paid' | null;
 *   status: string;
 *   detail: string | null;
 *   accessibilityLabel: string;
 * }} BookingPaymentModel
 */

/**
 * Money already collected, shown as green negative rows above the balance.
 * A single partial payment is "Deposit paid". A settled payment uses its method name.
 *
 * @param {{
 *   paidOnlineCents: number;
 *   sessionPaidCents: number;
 *   sessionMethod?: string;
 *   balanceCents: number;
 * }} args
 * @returns {Array<{ id: string; label: string; value: string }>}
 */
function buildCollectedLines({
  paidOnlineCents,
  sessionPaidCents,
  sessionMethod = '',
  balanceCents,
}) {
  const online = Math.max(0, Math.round(paidOnlineCents));
  const session = Math.max(0, Math.round(sessionPaidCents));
  const partial = balanceCents > 0;
  /** @type {Array<{ id: string; label: string; value: string }>} */
  const lines = [];
  if (online > 0) {
    lines.push({
      id: 'paid-online',
      label:
        session <= 0 && partial ? i18n.t('bookings.depositPaid') : i18n.t('bookings.paidOnline'),
      value: `-${formatMoney(online / 100)}`,
    });
  }
  if (session > 0) {
    lines.push({
      id: 'paid-session',
      label:
        online <= 0 && partial
          ? i18n.t('bookings.depositPaid')
          : getSessionPaymentMethodLabel(sessionMethod),
      value: `-${formatMoney(session / 100)}`,
    });
  }
  return lines;
}

function emptyPaymentModel() {
  return {
    visible: false,
    variant: null,
    status: '',
    detail: null,
    accessibilityLabel: '',
  };
}

/**
 * When `booking_payments` still stores pre-discount service+add-on totals,
 * rewrite total/remaining for UI so Pay in person / deposit match the sale.
 *
 * @param {ReturnType<typeof normalizeBookingPaymentSummary>} paymentSummary
 * @param {{
 *   servicePriceCents: number;
 *   addOnsTotalCents: number;
 *   discountCents: number;
 * }} args
 */
export function reconcilePaymentSummaryWithDiscount(
  paymentSummary,
  { servicePriceCents, addOnsTotalCents, discountCents },
) {
  if (!paymentSummary || discountCents <= 0) return paymentSummary;

  const grossCents = Math.max(0, Math.round(servicePriceCents) + Math.round(addOnsTotalCents));
  const netCents = Math.max(0, grossCents - Math.max(0, Math.round(discountCents)));
  const total = Math.max(0, Math.round(paymentSummary.totalAmountCents));
  const rem = Math.max(0, Math.round(paymentSummary.remainingAmountCents));
  const paid = Math.max(0, Math.round(paymentSummary.paidOnlineAmountCents));
  const sessionFees = Math.max(0, Math.round(paymentSummary.sessionFeesTotalCents));

  // Payment row matches pre-discount gross (common after sale snapshot lands on booking only).
  if (total !== grossCents || sessionFees > 0) {
    return paymentSummary;
  }

  const nextTotal = netCents;
  const nextRem =
    rem === total || rem === grossCents
      ? Math.max(0, nextTotal - paid)
      : Math.max(0, rem - discountCents);

  return {
    ...paymentSummary,
    totalAmountCents: nextTotal,
    remainingAmountCents: nextRem,
  };
}

/**
 * After owner edits job prices, `booking_payments` can lag behind Visit total.
 * Heal total/remaining from the current visit net (service + add-ons − discount + tax).
 * Session fees stay in the total. Remaining follows the payment-row consistency check.
 *
 * @param {ReturnType<typeof normalizeBookingPaymentSummary>} paymentSummary
 * @param {{ visitNetCents: number }} args
 */
export function reconcilePaymentSummaryWithVisitTotal(paymentSummary, { visitNetCents }) {
  if (!paymentSummary) return paymentSummary;

  const sessionFees = Math.max(0, Math.round(Number(paymentSummary.sessionFeesTotalCents) || 0));
  const sessionDiscounts = Math.max(
    0,
    Math.round(Number(paymentSummary.sessionDiscountsTotalCents) || 0),
  );
  const sessionPayment = Math.max(
    0,
    Math.round(Number(paymentSummary.sessionPaymentAmountCents) || 0),
  );
  const expectedTotal = Math.max(0, Math.round(Number(visitNetCents) || 0) + sessionFees);
  const paid = Math.max(0, Math.round(Number(paymentSummary.paidOnlineAmountCents) || 0));
  const expectedRem = Math.max(0, expectedTotal - paid - sessionDiscounts - sessionPayment);
  const total = Math.max(0, Math.round(Number(paymentSummary.totalAmountCents) || 0));
  const rem = Math.max(0, Math.round(Number(paymentSummary.remainingAmountCents) || 0));

  if (total === expectedTotal && rem === expectedRem) {
    return paymentSummary;
  }

  return {
    ...paymentSummary,
    totalAmountCents: expectedTotal,
    remainingAmountCents: expectedRem,
  };
}

/**
 * Booking details Payment block — variant logic aligned with web `AvailabilityBookingDetailPanel`.
 * Omits the section when there is no merged `booking_payments` row, or when there is no
 * actionable payment state (e.g. `pay_now` with zero online paid and no in-person framing).
 *
 * @param {Record<string, unknown> | null | undefined} paymentRaw
 * @param {string | null | undefined} [bookingStatus]
 * @returns {BookingPaymentModel}
 */
export function buildBookingPaymentSection(paymentRaw, bookingStatus, jobStatus) {
  const payment = normalizeBookingPaymentSummary(paymentRaw);
  if (!payment) {
    return emptyPaymentModel();
  }

  const rem = Math.max(0, Math.round(payment.remainingAmountCents));
  const method = String(payment.paymentMethodSelected ?? '')
    .trim()
    .toLowerCase();
  const total = Math.max(0, Math.round(payment.totalAmountCents));
  const paymentStatus = String(payment.paymentStatus ?? '')
    .trim()
    .toLowerCase();
  const fmt = (cents) => formatMoneyFromCents(cents, payment.currency);
  const resolved = resolveSessionPaymentForDisplay(payment, bookingStatus, jobStatus);
  const paid = Math.max(0, Math.round(resolved.paidOnlineCents));
  const sessionMethod = resolved.sessionMethod;
  const sessionPaid = Math.max(0, Math.round(resolved.sessionPaidCents));

  if (sessionMethod && sessionPaid > 0) {
    const status = getSessionPaymentMethodLabel(sessionMethod);
    const detail =
      paid > 0
        ? i18n.t('common.paidOnlineSession', {
            online: fmt(paid),
            session: fmt(sessionPaid),
            method: status.toLowerCase(),
          })
        : fmt(sessionPaid);
    const accessibilityLabel =
      paid > 0
        ? i18n.t('common.paidOnlineAndCollected', {
            status,
            online: fmt(paid),
            session: fmt(sessionPaid),
            method: status.toLowerCase(),
          })
        : i18n.t('common.statusCollected', { status, amount: fmt(sessionPaid) });
    return {
      visible: true,
      variant: 'session_paid',
      status,
      detail,
      accessibilityLabel,
    };
  }

  if (paymentStatus === 'paid' || paymentStatus === 'paid_full') {
    if (rem <= 0 && paid > 0 && total > 0 && !sessionMethod) {
      return {
        visible: true,
        variant: 'paid_full',
        status: i18n.t('bookings.paidOnline'),
        detail: fmt(paid),
        accessibilityLabel: i18n.t('bookings.paidOnlineAmount', { amount: fmt(paid) }),
      };
    }
  }

  /**
   * In-person / no app checkout: explicit `pay_in_person`, or `none` from owner manual + web no-checkout
   * (`POST /api/public/bookings` with `paymentMethodSelected: "none"` → `booking_payments.payment_method_selected`).
   * Do not fold `pay_now` in here — zero online paid on pay_now has no clear UI state; hide the block.
   */
  if (method === 'membership') {
    return {
      visible: true,
      variant: 'membership',
      status: i18n.t('bookings.subscriptionAppointment'),
      detail: null,
      showMembershipMark: true,
      accessibilityLabel: i18n.t('bookings.subscriptionNoPayment'),
    };
  }

  const requiredOnline = Math.max(0, Math.round(payment.requiredOnlineAmountCents ?? 0));
  const depositAwaitingPayment =
    paid <= 0 && rem > 0 && (paymentStatus === 'awaiting_payment' || requiredOnline > 0);

  const isCollectAtServiceNoOnlinePaid =
    !depositAwaitingPayment &&
    paid <= 0 &&
    (method === 'pay_in_person' || method === 'none' || method === '');

  /** @type {'pay_in_person' | 'deposit' | 'deposit_due' | 'paid_full' | 'other'} */
  let variant;
  if (depositAwaitingPayment) {
    variant = 'deposit_due';
  } else if (isCollectAtServiceNoOnlinePaid) {
    variant = 'pay_in_person';
  } else if (paid > 0 && rem > 0) {
    variant = 'deposit';
  } else if (paid > 0 && rem <= 0) {
    variant = 'paid_full';
  } else {
    variant = 'other';
  }

  if (variant === 'other') {
    if (paymentStatus === 'paid' && rem <= 0 && total <= 0) {
      return {
        visible: true,
        variant: 'paid_full',
        status: i18n.t('bookings.paid'),
        detail: i18n.t('bookings.noCharge'),
        accessibilityLabel: i18n.t('bookings.paidNoCharge'),
      };
    }
    return emptyPaymentModel();
  }

  if (variant === 'pay_in_person') {
    const detail =
      total > 0 ? i18n.t('bookings.amountDue', { amount: fmt(rem) }) : i18n.t('bookings.noCharge');
    const accessibilityLabel =
      total > 0
        ? i18n.t('bookings.payInPersonDueA11y', { amount: fmt(rem) })
        : i18n.t('bookings.payInPersonNoChargeA11y');
    return {
      visible: true,
      variant,
      status: i18n.t('bookings.payInPerson'),
      detail,
      accessibilityLabel,
    };
  }

  if (variant === 'deposit_due') {
    const dueCents = requiredOnline > 0 ? requiredOnline : rem;
    const detail = i18n.t('bookings.amountDue', { amount: fmt(dueCents) });
    return {
      visible: true,
      variant,
      status: i18n.t('bookings.depositDue'),
      detail,
      accessibilityLabel: i18n.t('bookings.depositDueUnpaidA11y', {
        amount: fmt(dueCents),
      }),
    };
  }

  if (variant === 'deposit') {
    const dueDetail = i18n.t('bookings.amountDue', { amount: fmt(rem) });
    const detail =
      method === 'pay_in_person'
        ? i18n.t('bookings.payInPersonDue', { amount: fmt(rem) })
        : dueDetail;
    const accessibilityLabel =
      method === 'pay_in_person'
        ? i18n.t('bookings.depositPayInPersonDueA11y', { amount: fmt(rem) })
        : i18n.t('bookings.depositDueA11y', { amount: fmt(rem) });
    return {
      visible: true,
      variant,
      status: i18n.t('bookings.depositPaid'),
      detail,
      accessibilityLabel,
    };
  }

  if (variant === 'paid_full') {
    const detail = fmt(paid);
    const accessibilityLabel = i18n.t('bookings.paidOnlineAmount', { amount: fmt(paid) });
    return {
      visible: true,
      variant,
      status: i18n.t('bookings.paidOnline'),
      detail,
      accessibilityLabel,
    };
  }

  return emptyPaymentModel();
}

/**
 * Vehicle line for detail UI — mirrors list card logic so we do not drop legacy fields.
 * @param {Record<string, unknown> | null | undefined} booking
 */
function buildVehicleDisplayLine(booking) {
  const parts = [
    booking?.customer_vehicle_year,
    clean(booking?.customer_vehicle_make, '').trim(),
    clean(booking?.customer_vehicle_model, '').trim(),
    booking?.vehicle_year,
    clean(booking?.vehicle_make, '').trim(),
    clean(booking?.vehicle_model, '').trim(),
    clean(booking?.vehicle_color, '').trim(),
  ].filter(Boolean);
  if (parts.length > 0) {
    return parts.join(' ').trim();
  }
  const single =
    (typeof booking?.vehicle === 'string' && booking.vehicle.trim()) ||
    (typeof booking?.vehicle_name === 'string' && booking.vehicle_name.trim()) ||
    (typeof booking?.car === 'string' && booking.car.trim()) ||
    (typeof booking?.car_name === 'string' && booking.car_name.trim()) ||
    '';
  return single.trim();
}

function normalizeAddonItems(addonDetails) {
  if (!addonDetails) {
    return [];
  }
  const parsed = typeof addonDetails === 'string' ? safeJsonParse(addonDetails) : addonDetails;
  if (!parsed) {
    return [];
  }
  const sourceItems = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed.items)
      ? parsed.items
      : Array.isArray(parsed.addons)
        ? parsed.addons
        : [];
  return sourceItems
    .map((item, idx) => {
      const cents = numberOrZero(item?.priceCents ?? item?.price_cents);
      const label =
        clean(item?.name, '') ||
        clean(item?.label, '') ||
        clean(item?.title, '') ||
        `Add-on ${idx + 1}`;
      return {
        id: String(item?.id ?? item?.addon_id ?? `addon-${idx + 1}`),
        name: label,
        price: cents / 100,
      };
    })
    .filter((item) => item.price >= 0);
}

function buildDateLine(ms, nowMs = Date.now()) {
  if (!Number.isFinite(ms)) {
    return i18n.t('bookings.dateNotSet');
  }
  const start = new Date(ms);
  const includeYear = start.getFullYear() !== new Date(nowMs).getFullYear();
  return start.toLocaleDateString(appDateLocale(i18n.language), {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    ...(includeYear ? { year: 'numeric' } : {}),
  });
}

function buildTimeLine(ms) {
  if (!Number.isFinite(ms)) {
    return i18n.t('bookings.timeNotSet');
  }
  return new Date(ms).toLocaleTimeString(appDateLocale(i18n.language), {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function buildBookingDetailsModel(booking) {
  const ms = parseBookingStartLocalMs(booking?.scheduled_date, booking?.start_time);
  const parsedJobs = parseJobDetailsFromBooking(booking?.job_details);
  const isMultiJob = parsedJobs.length > 1;
  const useJobDetails = parsedJobs.length > 0;

  const serviceNameRaw = clean(booking?.service_name, i18n.t('common.detailPackage'));
  const { primary: legacyServiceName, pricingOption: legacyPricingOption } =
    splitBookingServiceName(serviceNameRaw);

  const legacyAddOns = normalizeAddonItems(booking?.addon_details);
  const jobAddOnsFlat = parsedJobs.flatMap((job, jobIdx) =>
    job.addOns.map((addon, addonIdx) => ({
      ...addon,
      id: `${job.id}-addon-${addon.id}-${addonIdx}`,
      jobId: job.id,
      jobIndex: jobIdx,
    })),
  );

  // Prefer job_details add-ons; if every job has none (legacy edit wrote only
  // addon_details), fall back so Summary matches the edit hub.
  const healLegacyAddOnsOntoJobs =
    useJobDetails && jobAddOnsFlat.length === 0 && legacyAddOns.length > 0;
  const addOns = !useJobDetails
    ? legacyAddOns
    : healLegacyAddOnsOntoJobs
      ? legacyAddOns.map((addon, addonIdx) => ({
          ...addon,
          id: `${parsedJobs[0]?.id ?? 'job'}-addon-${addon.id}-${addonIdx}`,
          jobId: parsedJobs[0]?.id,
          jobIndex: 0,
        }))
      : jobAddOnsFlat;
  const addOnsTotal = addOns.reduce((sum, item) => sum + item.price, 0);

  const jobsServiceTotal = parsedJobs.reduce((sum, job) => sum + job.servicePrice, 0);
  const legacyServicePrice = Number.isFinite(Number(booking?.service_price_cents))
    ? Number(booking.service_price_cents) / 100
    : null;
  const servicePrice = useJobDetails ? jobsServiceTotal : legacyServicePrice;

  const scheduleJobs = useJobDetails
    ? parsedJobs.map((job) => ({
        id: job.id,
        serviceName: job.serviceName,
        pricingOption: job.pricingOption,
        vehicleLine: job.vehicleLine,
      }))
    : [
        {
          id: 'legacy',
          serviceName: legacyServiceName,
          pricingOption: legacyPricingOption,
          vehicleLine: '',
        },
      ];

  const scheduleServiceName = isMultiJob
    ? `${parsedJobs.length} jobs`
    : scheduleJobs[0]?.serviceName || legacyServiceName;
  const schedulePricingOption = isMultiJob ? null : (scheduleJobs[0]?.pricingOption ?? null);

  const discount = resolveBookingDiscount(booking);
  const discountDollars = discount?.discountDollars ?? 0;
  const servicePriceCents = Number.isFinite(servicePrice) ? Math.round(servicePrice * 100) : 0;
  const addOnsTotalCents = Math.round(Math.max(0, addOnsTotal) * 100);
  const discountCents = discount?.discountCents ?? 0;
  const visitNetCents = Math.max(0, servicePriceCents + addOnsTotalCents - discountCents);

  let paymentSummary = reconcilePaymentSummaryWithDiscount(
    normalizeBookingPaymentSummary(booking?.payment),
    {
      servicePriceCents,
      addOnsTotalCents,
      discountCents,
    },
  );
  const storedTaxCents = Math.max(0, Math.round(Number(paymentSummary?.taxCents) || 0));
  const isMembershipVisit =
    String(paymentSummary?.paymentMethodSelected ?? '')
      .trim()
      .toLowerCase() === 'membership';
  const resolvedTaxCents = resolveBookingTaxCents({
    taxableBaseCents: visitNetCents,
    taxRateBps: paymentSummary?.taxRateBps,
    storedTaxCents,
    isMembershipVisit,
  });
  // Only heal stale payment totals when we know the visit pricing (jobs or service_price_cents).
  if (useJobDetails || Number.isFinite(legacyServicePrice)) {
    paymentSummary = reconcilePaymentSummaryWithVisitTotal(paymentSummary, {
      visitNetCents: visitNetCents + resolvedTaxCents,
    });
  }
  const resolvedSessionPayment = resolveSessionPaymentForDisplay(
    paymentSummary,
    booking?.status,
    booking?.job_status,
  );
  const sessionAdjustments = resolveBookingSessionFees({
    sessionFeeLines: booking?.session_fee_lines ?? booking?.sessionFeeLines,
    invoiceSnapshot: booking?.invoice_snapshot ?? booking?.invoiceSnapshot,
    paymentSummary,
    servicePrice,
    addOnsTotal,
    discountDollars,
    sessionPaymentAmountCents: resolvedSessionPayment.sessionPaidCents,
    paidOnlineCents: resolvedSessionPayment.paidOnlineCents,
  });
  const sessionFees = sessionAdjustments.filter((item) => item.kind !== 'discount');
  const sessionDiscounts = sessionAdjustments.filter((item) => item.kind === 'discount');
  const sessionFeesTotal = sessionFees.reduce((sum, item) => sum + item.price, 0);
  const sessionDiscountsTotal = sessionDiscounts.reduce((sum, item) => sum + item.price, 0);
  const taxDollars = resolvedTaxCents / 100;
  const computedTotal = Number.isFinite(servicePrice)
    ? Math.max(0, servicePrice + addOnsTotal - discountDollars - sessionDiscountsTotal) +
      sessionFeesTotal +
      taxDollars
    : null;
  const paymentTotal =
    paymentSummary?.totalAmountCents > 0 ? paymentSummary.totalAmountCents / 100 : null;
  const total =
    Number.isFinite(computedTotal) &&
    (sessionFeesTotal > 0 || sessionDiscountsTotal > 0 || discountDollars > 0) &&
    (!Number.isFinite(paymentTotal) ||
      paymentTotal < computedTotal - 0.001 ||
      ((discountDollars > 0 || sessionDiscountsTotal > 0) &&
        Math.abs(paymentTotal - computedTotal) > 0.001))
      ? computedTotal
      : Number.isFinite(paymentTotal)
        ? paymentTotal
        : computedTotal;
  const totalCents = Number.isFinite(total) ? Math.round(total * 100) : null;
  const collectedCents =
    Math.max(0, Math.round(resolvedSessionPayment.paidOnlineCents)) +
    Math.max(0, Math.round(resolvedSessionPayment.sessionPaidCents));
  const balanceCents = totalCents == null ? null : Math.max(0, totalCents - collectedCents);
  const subtotalCents = Number.isFinite(servicePrice)
    ? Math.round(Math.max(0, servicePrice + addOnsTotal) * 100)
    : null;
  const collected = buildCollectedLines({
    paidOnlineCents: resolvedSessionPayment.paidOnlineCents,
    sessionPaidCents: resolvedSessionPayment.sessionPaidCents,
    sessionMethod: resolvedSessionPayment.sessionMethod,
    balanceCents: balanceCents ?? 0,
  });
  const tipCents = Math.max(0, Math.round(Number(paymentSummary?.tipCents) || 0));
  const showSubtotal =
    subtotalCents != null &&
    (discountDollars > 0 ||
      resolvedTaxCents > 0 ||
      sessionFees.length > 0 ||
      sessionDiscounts.length > 0 ||
      collectedCents > 0 ||
      tipCents > 0);

  const legacyVehicleLine = buildVehicleDisplayLine(booking);

  const priceJobs = useJobDetails
    ? parsedJobs.map((job, index) => {
        const jobAddOns =
          healLegacyAddOnsOntoJobs && index === 0 && job.addOns.length === 0
            ? legacyAddOns
            : job.addOns;
        return {
          id: job.id,
          serviceName: job.serviceName,
          pricingOption: job.pricingOption,
          vehicleLine: job.vehicleLine,
          servicePriceLabel: formatMoney(job.servicePrice),
          addOns: jobAddOns.map((item) => ({
            ...item,
            priceLabel: formatMoney(item.price),
          })),
        };
      })
    : [
        {
          id: 'legacy',
          serviceName: legacyServiceName,
          pricingOption: legacyPricingOption,
          vehicleLine: legacyVehicleLine,
          servicePriceLabel: formatMoneyOrFallback(legacyServicePrice),
          addOns: legacyAddOns.map((item) => ({
            ...item,
            priceLabel: formatMoney(item.price),
          })),
        },
      ];

  // Vehicles show on Summary job cards — avoid a duplicate Vehicle section.
  const jobsHaveVehicleLines = priceJobs.some((job) => String(job.vehicleLine ?? '').trim());
  const vehicleLine = jobsHaveVehicleLines ? '' : legacyVehicleLine;
  const hasVehicle = vehicleLine.length > 0;
  const vehicleRows = hasVehicle
    ? [{ key: 'vehicle-legacy', icon: 'car-sport-outline', value: legacyVehicleLine }]
    : [];

  const addressForm = {
    street: clean(booking?.customer_street_address, ''),
    unit: clean(booking?.customer_unit_apt, ''),
    city: clean(booking?.customer_city, ''),
    state: clean(booking?.customer_state, ''),
    zip: clean(booking?.customer_zip, ''),
  };
  const addressParts = [
    addressForm.street,
    addressForm.unit,
    addressForm.city,
    addressForm.state,
    addressForm.zip,
  ].filter(Boolean);
  const addressLine = addressParts.join(', ');
  const hasAddress = Boolean(addressLine);
  const locationLines = formatLocationCardLines(addressForm);

  const customerPhoneDisplay = String(
    formatPhoneWithCountryCode(booking?.customer_phone) ?? '',
  ).trim();
  const customerEmailRaw = booking?.customer_email;
  const customerEmailDisplay = typeof customerEmailRaw === 'string' ? customerEmailRaw.trim() : '';
  const notesRaw = typeof booking?.customer_notes === 'string' ? booking.customer_notes.trim() : '';

  return {
    bookingId: booking?.id || '',
    status: clean(booking?.status, 'confirmed'),
    jobCount: useJobDetails
      ? parsedJobs.length
      : Math.max(1, Math.round(Number(booking?.visit_job_count) || 1)),
    isMultiJob,
    /** True when booking has `job_details` (length ≥ 1); source of truth for service/add-ons. */
    hasJobDetails: useJobDetails,
    schedule: {
      serviceName: scheduleServiceName,
      pricingOption: schedulePricingOption,
      jobs: scheduleJobs,
      isMultiJob,
      /** Service/add-ons live in Summary job cards — Schedule is date/time/duration only. */
      omitServiceBlock: true,
      date: buildDateLine(ms),
      headlineDate: formatHeadlineDate(ms),
      time: buildTimeLine(ms),
      timeRange: formatTimeRange(ms, booking?.duration_minutes),
      duration: formatDuration(booking?.duration_minutes),
      /** Words for the real visit. Null until mark complete seals `actual_duration_seconds`. */
      actualDuration: formatActualDurationCompact(booking?.actual_duration_seconds),
      actualDurationSeconds: readActualDurationSeconds(booking?.actual_duration_seconds),
    },
    price: {
      servicePrice,
      addOns,
      sessionFees,
      sessionDiscounts,
      total,
    },
    customer: {
      id: String(booking?.customer_id ?? '').trim() || null,
      name: clean(booking?.customer_name, i18n.t('common.walkInCustomer')),
      phone: customerPhoneDisplay,
      email: customerEmailDisplay,
    },
    location: {
      address: addressLine,
      primary: locationLines.primary || addressLine,
      secondary: locationLines.secondary,
      hasAddress,
    },
    vehicle: vehicleLine,
    hasVehicle,
    vehicleRows,
    notes: notesRaw,
    formattedPrice: {
      servicePrice: formatMoneyOrFallback(useJobDetails ? jobsServiceTotal : servicePrice),
      jobs: priceJobs,
      isMultiJob,
      addOnsTotal: formatMoney(addOnsTotal),
      hasAddOns: addOns.length > 0,
      hasDiscount: discountDollars > 0,
      discount: discount
        ? {
            label: discount.label,
            value: `−${formatMoney(discountDollars)}`,
          }
        : null,
      hasTax: resolvedTaxCents > 0,
      tax:
        resolvedTaxCents > 0
          ? {
              label: formatTaxLineLabel(paymentSummary?.taxRateBps),
              value: formatMoneyFromCents(resolvedTaxCents, paymentSummary?.currency),
            }
          : null,
      sessionFeesTotal: formatMoney(sessionFeesTotal),
      hasSessionFees: sessionFees.length > 0,
      hasSessionDiscounts: sessionDiscounts.length > 0,
      total: formatMoneyOrFallback(total),
      subtotal: subtotalCents == null ? null : formatMoney(subtotalCents / 100),
      showSubtotal,
      balance:
        balanceCents == null ? formatMoneyOrFallback(total) : formatMoney(balanceCents / 100),
      collected,
      hasTip: tipCents > 0,
      tip:
        tipCents > 0
          ? {
              label: i18n.t('bookings.complete.tip'),
              value: formatMoney(tipCents / 100),
            }
          : null,
      addOns: addOns.map((item) => ({ ...item, priceLabel: formatMoney(item.price) })),
      sessionFees: sessionFees.map((item) => ({ ...item, priceLabel: formatMoney(item.price) })),
      sessionDiscounts: sessionDiscounts.map((item) => ({
        ...item,
        priceLabel: `−${formatMoney(item.price)}`,
      })),
    },
    payment: {
      ...buildBookingPaymentSection(paymentSummary, booking?.status, booking?.job_status),
      depositResolution: paymentSummary?.depositResolution ?? null,
      refundStatus: paymentSummary?.refundStatus ?? null,
    },
  };
}
