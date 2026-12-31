/** Stripe minimum for a card charge. */
export const MIN_DEPOSIT_CENTS = 50;

/**
 * Same preview math as the server: fixed cents, or percent of the visit total
 * after sale and tax. Caps at the visit total.
 *
 * @param {{
 *   visitTotalCents?: number;
 *   depositType?: string | null;
 *   depositValue?: number | null;
 * }} args
 * @returns {number}
 */
export function previewDepositCents({
  visitTotalCents = 0,
  depositType = null,
  depositValue = 0,
} = {}) {
  const total = Math.max(0, Math.round(Number(visitTotalCents) || 0));
  const value = Number(depositValue);
  if (total <= 0 || !Number.isFinite(value) || value <= 0) return 0;

  if (depositType === 'fixed') {
    return Math.min(total, Math.round(value));
  }
  if (depositType === 'percent') {
    const pct = Math.min(100, Math.max(0, value));
    return Math.min(total, Math.round((total * pct) / 100));
  }
  return 0;
}

/**
 * First lock that applies. `null` means the owner can turn the toggle on.
 *
 * @param {{
 *   hasProAccess?: boolean;
 *   paymentsEnabled?: boolean;
 *   stripeReady?: boolean;
 *   depositsEnabled?: boolean;
 *   depositValue?: number | null;
 *   previewCents?: number;
 * }} args
 * @returns {'pro' | 'payments' | 'depositsOff' | 'amountMissing' | 'minAmount' | null}
 */
export function resolveReviewDepositLockReason({
  hasProAccess = false,
  paymentsEnabled = false,
  stripeReady = false,
  depositsEnabled = false,
  depositValue = 0,
  previewCents = 0,
} = {}) {
  if (!hasProAccess) return 'pro';
  if (!paymentsEnabled || !stripeReady) return 'payments';
  if (!depositsEnabled) return 'depositsOff';
  if (!(Number(depositValue) > 0)) return 'amountMissing';
  if (previewCents > 0 && previewCents < MIN_DEPOSIT_CENTS) return 'minAmount';
  if (previewCents < MIN_DEPOSIT_CENTS) return 'amountMissing';
  return null;
}

/**
 * Review-step deposit toggle. Hidden for membership visits and $0 totals.
 *
 * @param {{
 *   isMembershipVisit?: boolean;
 *   visitTotalCents?: number;
 *   hasProAccess?: boolean;
 *   ownerProfileLoading?: boolean;
 *   paymentsEnabled?: boolean;
 *   stripeReady?: boolean;
 *   depositsEnabled?: boolean;
 *   depositType?: string | null;
 *   depositValue?: number | null;
 *   settingsReady?: boolean;
 * }} args
 */
export function buildReviewDepositPreview({
  isMembershipVisit = false,
  visitTotalCents = 0,
  hasProAccess = false,
  ownerProfileLoading = false,
  paymentsEnabled = false,
  stripeReady = false,
  depositsEnabled = false,
  depositType = null,
  depositValue = 0,
  settingsReady = false,
} = {}) {
  const total = Math.max(0, Math.round(Number(visitTotalCents) || 0));
  const visible = !isMembershipVisit && total > 0;
  if (!visible) {
    return {
      visible: false,
      canEnable: false,
      lockReason: null,
      previewCents: 0,
    };
  }

  const previewCents = previewDepositCents({
    visitTotalCents: total,
    depositType,
    depositValue,
  });

  if (ownerProfileLoading) {
    return {
      visible: true,
      canEnable: false,
      lockReason: 'loading',
      previewCents,
    };
  }

  if (!hasProAccess) {
    return {
      visible: true,
      canEnable: false,
      lockReason: 'pro',
      previewCents,
    };
  }

  if (!settingsReady) {
    return {
      visible: true,
      canEnable: false,
      lockReason: 'loading',
      previewCents,
    };
  }

  const lockReason = resolveReviewDepositLockReason({
    hasProAccess,
    paymentsEnabled,
    stripeReady,
    depositsEnabled,
    depositValue,
    previewCents,
  });

  return {
    visible: true,
    canEnable: lockReason == null,
    lockReason,
    previewCents,
  };
}
