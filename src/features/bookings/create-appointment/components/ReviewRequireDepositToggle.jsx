import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Switch, View } from 'react-native';
import { AppText, DetailsSectionCard } from '../../../../components/ui';
import { useTheme } from '../../../../theme';
import { formatUsdFromCents } from '../utils/priceLabelMath';

const LOCK_COPY_KEY = {
  pro: 'bookings.create.depositsOnPro',
  payments: 'bookings.create.turnOnCardPayments',
  depositsOff: 'bookings.create.turnOnDeposits',
  amountMissing: 'bookings.create.setDepositAmount',
  minAmount: 'bookings.create.depositMinFiftyCents',
};

/**
 * Review toggle: owner can ask the customer to pay the shop deposit later on the hub.
 *
 * @param {{
 *   value?: boolean;
 *   onValueChange?: (next: boolean) => void;
 *   disabled?: boolean;
 *   previewCents?: number;
 *   lockReason?: string | null;
 * }} props
 */
export function ReviewRequireDepositToggle({
  value = false,
  onValueChange,
  disabled = false,
  previewCents = 0,
  lockReason = null,
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const locked = Boolean(disabled || (lockReason && lockReason !== 'loading'));
  const amountLabel =
    previewCents > 0 ? formatUsdFromCents(previewCents, { forceCents: true }) : '';
  const lockMessage = lockReason && LOCK_COPY_KEY[lockReason] ? t(LOCK_COPY_KEY[lockReason]) : '';
  const showAmount = Boolean(value && amountLabel && !lockMessage);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          minHeight: 52,
          paddingHorizontal: 16,
          paddingVertical: 12,
          width: '100%',
        },
        labelCol: {
          flex: 1,
          justifyContent: 'center',
          minWidth: 0,
          paddingRight: 12,
        },
        label: {
          color: colors.text,
          fontSize: 14,
          fontWeight: '600',
          letterSpacing: -0.15,
        },
        amount: {
          color: colors.textMuted,
          fontSize: 13,
          letterSpacing: -0.1,
          marginTop: 3,
        },
        lock: {
          color: colors.textMuted,
          fontSize: 13,
          letterSpacing: -0.1,
          lineHeight: 18,
          marginTop: 4,
        },
        switchCol: {
          alignItems: 'flex-end',
          flexShrink: 0,
          justifyContent: 'center',
        },
      }),
    [colors.text, colors.textMuted],
  );

  return (
    <DetailsSectionCard flush>
      <View style={styles.row} testID="review-require-deposit">
        <View style={styles.labelCol}>
          <AppText style={styles.label}>{t('bookings.create.requireDeposit')}</AppText>
          {showAmount ? (
            <AppText selectable style={styles.amount}>
              {amountLabel}
            </AppText>
          ) : null}
          {lockMessage ? <AppText style={styles.lock}>{lockMessage}</AppText> : null}
        </View>
        <View style={styles.switchCol}>
          <Switch
            accessibilityLabel={t('bookings.create.requireDeposit')}
            accessibilityState={{ disabled: locked, checked: Boolean(value) }}
            disabled={locked}
            thumbColor={value ? '#f8fafc' : '#f4f4f5'}
            trackColor={{ false: colors.borderStrong, true: '#10b981' }}
            value={Boolean(value) && !locked}
            onValueChange={(next) => {
              if (locked) return;
              onValueChange?.(next);
            }}
          />
        </View>
      </View>
    </DetailsSectionCard>
  );
}
