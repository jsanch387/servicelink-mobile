function paidWithText(item) {
  return `${item?.methodLabel ?? ''} ${item?.subtitle ?? ''}`;
}

/**
 * Glyph for a transaction row. A card or subscription charge is never a plain dot.
 *
 * @param {import('../constants/paymentsTransactions').PaymentsTransactionItem} item
 * @returns {{ icon: string; iconLibrary?: 'material-community' }}
 */
export function transactionRowIcon(item) {
  const title = String(item?.title ?? '');
  const method = paidWithText(item);
  if (item?.kind === 'refund') return { icon: 'return-down-back' };
  if (item?.source === 'tap_to_pay') return { icon: 'phone-portrait' };
  if (item?.source === 'payment_link') return { icon: 'link' };
  if (item?.source === 'booking') return { icon: 'card' };
  if (item?.source === 'membership' || /subscription/i.test(title)) return { icon: 'repeat' };
  if (item?.source === 'payout') return { icon: 'arrow-down-circle' };
  if (item?.source === 'cash' || /cash/i.test(method)) {
    return { icon: 'cash-multiple', iconLibrary: 'material-community' };
  }
  if (item?.source === 'payment_app') return { icon: 'wallet' };
  if (/card/i.test(method)) return { icon: 'card' };
  return { icon: 'receipt' };
}
