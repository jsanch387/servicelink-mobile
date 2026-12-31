import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppText, BottomSheetModal, Button } from '../../../../components/ui';
import { useTheme } from '../../../../theme';

/**
 * Owner cancel when a deposit was already collected.
 * Step 1: refund or keep. Step 2: confirm the refund amount.
 *
 * @param {{
 *   visible: boolean;
 *   amountLabel: string;
 *   isUpdating?: boolean;
 *   updatingKind?: 'keep' | 'refund' | null;
 *   error?: string | null;
 *   onRequestClose: () => void;
 *   onKeepDeposit?: () => void;
 *   onConfirmRefund?: () => void;
 * }} props
 */
export function BookingDepositCancelSheet({
  visible,
  amountLabel,
  isUpdating = false,
  updatingKind = null,
  error = null,
  onRequestClose,
  onKeepDeposit,
  onConfirmRefund,
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [showRefundConfirm, setShowRefundConfirm] = useState(false);

  useEffect(() => {
    if (visible) {
      setShowRefundConfirm(false);
    }
  }, [visible]);

  const title = showRefundConfirm
    ? t('bookings.refundDepositTitle')
    : t('bookings.cancelBookingWithDepositTitle');
  const body = showRefundConfirm
    ? t('bookings.refundDepositBody', { amount: amountLabel })
    : t('bookings.cancelBookingWithDepositBody', { amount: amountLabel });
  const isKeeping = isUpdating && updatingKind === 'keep';
  const isRefunding = isUpdating && updatingKind === 'refund';

  return (
    <BottomSheetModal
      allowBackdropClose={!isUpdating}
      footer={
        <View style={styles.footer}>
          {showRefundConfirm ? (
            <View style={styles.row}>
              <View style={styles.rowGrow}>
                <Button
                  accessibilityLabel={t('common.back')}
                  disabled={isUpdating}
                  fullWidth
                  title={t('common.back')}
                  variant="secondary"
                  onPress={() => setShowRefundConfirm(false)}
                />
              </View>
              <View style={styles.rowGrow}>
                <Button
                  accessibilityLabel={
                    isRefunding ? t('bookings.refunding') : t('bookings.refundAndCancel')
                  }
                  disabled={isUpdating}
                  fullWidth
                  loading={isRefunding}
                  loadingNode={
                    <View style={styles.loadingRow}>
                      <ActivityIndicator color={colors.buttonDangerText ?? '#ffffff'} />
                      <AppText style={[styles.loadingLabel, { color: colors.buttonDangerText }]}>
                        {t('bookings.refunding')}
                      </AppText>
                    </View>
                  }
                  title={t('bookings.refundAndCancel')}
                  variant="danger"
                  onPress={onConfirmRefund}
                />
              </View>
            </View>
          ) : (
            <>
              <Button
                accessibilityLabel={t('bookings.refundAmount', { amount: amountLabel })}
                disabled={isUpdating}
                fullWidth
                title={t('bookings.refundAmount', { amount: amountLabel })}
                variant="secondary"
                onPress={() => setShowRefundConfirm(true)}
              />
              <Button
                accessibilityLabel={
                  isKeeping ? t('bookings.cancelling') : t('bookings.keepDepositAndCancel')
                }
                disabled={isUpdating}
                fullWidth
                title={isKeeping ? t('bookings.cancelling') : t('bookings.keepDepositAndCancel')}
                variant="danger"
                onPress={onKeepDeposit}
              />
            </>
          )}
        </View>
      }
      centerContent
      pageSheet={false}
      sheetHeightPercent={36}
      showCloseButton={!isUpdating}
      showHeaderDivider
      stickyFooter
      title={title}
      visible={visible}
      onRequestClose={isUpdating ? () => {} : onRequestClose}
    >
      <View style={styles.body}>
        <AppText style={[styles.copy, { color: colors.textMuted }]}>{body}</AppText>
        {error ? (
          <AppText accessibilityRole="alert" style={[styles.error, { color: colors.danger }]}>
            {error}
          </AppText>
        ) : null}
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: 12,
    width: '100%',
  },
  copy: {
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 23,
    textAlign: 'center',
    width: '100%',
  },
  error: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    width: '100%',
  },
  footer: {
    gap: 12,
    paddingTop: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  rowGrow: {
    flex: 1,
    minWidth: 0,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loadingLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
});
