import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText, DetailsSectionCard } from '../../../../components/ui';
import { useTheme } from '../../../../theme';
import { bookingDepositCancelOutcome } from '../utils/bookingPaidOnlineCancelCents';

/**
 * `$80.00 due` becomes a bold figure plus a quiet suffix.
 * Anything else stays one trailing line.
 *
 * @param {string} detail
 * @returns {{ figure: string; suffix: string } | null}
 */
function splitPrice(detail) {
  const raw = String(detail ?? '').trim();
  if (!raw) return null;
  const money = raw.match(/^(\$[\d,]+(?:\.\d{2})?)\s*(.*)$/);
  if (!money) return { figure: raw, suffix: '' };
  return { figure: money[1], suffix: String(money[2] ?? '').trim() };
}

/**
 * Minimal payment line: method on the left, price on the right.
 *
 * @param {object} props
 * @param {object} props.payment — output of {@link buildBookingPaymentSection}
 */
export function BookingPaymentSection({ payment }) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          width: '100%',
        },
        labelCol: {
          flex: 1,
          justifyContent: 'center',
          minWidth: 0,
        },
        label: {
          color: colors.text,
          fontSize: 15,
          fontWeight: '400',
          lineHeight: 21,
        },
        priceCol: {
          alignItems: 'baseline',
          flexDirection: 'row',
          justifyContent: 'flex-end',
          marginLeft: 12,
          maxWidth: '52%',
        },
        figureWrap: {
          flexShrink: 1,
          minWidth: 0,
        },
        figure: {
          color: colors.text,
          fontSize: 15,
          fontWeight: '700',
          lineHeight: 21,
          textAlign: 'right',
        },
        suffixWrap: {
          marginLeft: 4,
        },
        suffix: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '400',
          lineHeight: 18,
        },
        outcomePill: {
          backgroundColor: colors.cardBorder,
          borderRadius: 999,
          paddingHorizontal: 8,
          paddingVertical: 3,
        },
        outcomeLabel: {
          color: colors.textMuted,
          fontSize: 12,
          fontWeight: '600',
          lineHeight: 16,
        },
      }),
    [colors],
  );

  if (!payment?.visible || !payment.status) {
    return null;
  }

  const status = String(payment.status).trim();
  const price = splitPrice(payment.detail);
  const outcome = bookingDepositCancelOutcome(payment);
  const outcomeLabel =
    outcome === 'kept'
      ? t('bookings.depositKept')
      : outcome === 'refundFailed'
        ? t('bookings.depositRefundFailed')
        : outcome === 'refundPending'
          ? t('bookings.depositRefundPending')
          : outcome === 'refunded'
            ? t('bookings.depositRefunded')
            : null;

  return (
    <DetailsSectionCard
      title={t('bookings.create.payment')}
      titleRight={
        outcomeLabel ? (
          <View style={styles.outcomePill}>
            <AppText style={styles.outcomeLabel}>{outcomeLabel}</AppText>
          </View>
        ) : null
      }
    >
      <View accessibilityLabel={payment.accessibilityLabel || status} style={styles.row}>
        <View style={styles.labelCol}>
          <AppText numberOfLines={1} style={styles.label}>
            {status}
          </AppText>
        </View>
        {price ? (
          <View style={styles.priceCol}>
            <View style={styles.figureWrap}>
              <AppText numberOfLines={1} style={styles.figure}>
                {price.figure}
              </AppText>
            </View>
            {price.suffix ? (
              <View style={styles.suffixWrap}>
                <AppText style={styles.suffix}>{price.suffix}</AppText>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    </DetailsSectionCard>
  );
}
