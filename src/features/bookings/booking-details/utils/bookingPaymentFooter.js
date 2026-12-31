import { i18n } from '../../../../i18n';

/**
 * Compact payment line under the balance.
 * The balance amount is its own row, so a due state is just "Due".
 *
 * @param {{
 *   visible?: boolean;
 *   status?: string;
 *   detail?: string | null;
 *   variant?: string | null;
 *   showMembershipMark?: boolean;
 *   accessibilityLabel?: string;
 * } | null | undefined} payment
 * @returns {{
 *   method: string;
 *   badge: string | null;
 *   tone: 'due' | 'paid' | 'muted';
 *   detail: string | null;
 *   accessibilityLabel: string;
 * } | null}
 */
export function bookingPaymentFooter(payment) {
  if (!payment?.visible) return null;
  const method = String(payment.status ?? '').trim();
  if (!method) return null;

  const detail = String(payment.detail ?? '').trim();
  const variant = payment.variant ?? null;
  const accessibilityLabel = String(payment.accessibilityLabel ?? '').trim() || method;

  if (variant === 'membership' || payment.showMembershipMark) {
    return { method, badge: null, tone: 'muted', detail: null, accessibilityLabel };
  }

  if (detail === i18n.t('bookings.noCharge') || /^no charge$/i.test(detail)) {
    return {
      method,
      badge: i18n.t('bookings.noCharge'),
      tone: 'muted',
      detail: null,
      accessibilityLabel,
    };
  }

  const dueAmount = detail.match(/(\$[\d,]+(?:\.\d{2})?)\s+due/i);
  const isDue =
    Boolean(dueAmount) ||
    variant === 'pay_in_person' ||
    variant === 'deposit' ||
    variant === 'deposit_due';
  if (isDue) {
    const payInPerson =
      variant === 'pay_in_person' ||
      method === i18n.t('bookings.payInPerson') ||
      /pay in person/i.test(detail) ||
      /pay in person/i.test(method);
    return {
      method: payInPerson
        ? i18n.t('bookings.payInPerson')
        : variant === 'deposit_due'
          ? i18n.t('bookings.depositDue')
          : '',
      badge: i18n.t('bookings.due'),
      tone: 'due',
      detail: null,
      accessibilityLabel,
    };
  }

  const paid =
    variant === 'paid_full' ||
    variant === 'session_paid' ||
    method === i18n.t('bookings.paidOnline') ||
    /^paid\b/i.test(method);
  if (paid) {
    const moneyOnly = /^\$[\d,]+(?:\.\d{2})?$/.test(detail);
    return {
      method,
      badge: i18n.t('bookings.paid'),
      tone: 'paid',
      detail: detail && !moneyOnly ? detail : null,
      accessibilityLabel,
    };
  }

  if (detail) {
    return { method, badge: null, tone: 'muted', detail, accessibilityLabel };
  }

  return { method, badge: null, tone: 'muted', detail: null, accessibilityLabel };
}
