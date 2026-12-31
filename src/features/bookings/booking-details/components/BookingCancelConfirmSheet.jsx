import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText, BottomSheetModal, Button } from '../../../../components/ui';
import { useTheme } from '../../../../theme';

/**
 * Simple cancel confirm when no online money was collected.
 *
 * @param {{
 *   visible: boolean;
 *   isUpdating?: boolean;
 *   error?: string | null;
 *   onRequestClose: () => void;
 *   onConfirm: () => void;
 * }} props
 */
export function BookingCancelConfirmSheet({
  visible,
  isUpdating = false,
  error = null,
  onRequestClose,
  onConfirm,
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <BottomSheetModal
      allowBackdropClose={!isUpdating}
      footer={
        <View style={styles.footer}>
          <View style={styles.row}>
            <View style={styles.rowGrow}>
              <Button
                accessibilityLabel={t('common.keep')}
                disabled={isUpdating}
                fullWidth
                title={t('common.keep')}
                variant="secondary"
                onPress={onRequestClose}
              />
            </View>
            <View style={styles.rowGrow}>
              <Button
                accessibilityLabel={t('bookings.cancelBooking')}
                disabled={isUpdating}
                fullWidth
                title={isUpdating ? t('bookings.cancelling') : t('bookings.cancelBooking')}
                variant="danger"
                onPress={onConfirm}
              />
            </View>
          </View>
        </View>
      }
      centerContent
      pageSheet={false}
      sheetHeightPercent={32}
      showCloseButton={!isUpdating}
      showHeaderDivider
      stickyFooter
      title={t('bookings.cancelBookingConfirmTitle')}
      visible={visible}
      onRequestClose={isUpdating ? () => {} : onRequestClose}
    >
      <View style={styles.body}>
        <AppText style={[styles.copy, { color: colors.textMuted }]}>
          {t('bookings.cancelBookingConfirmBody')}
        </AppText>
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
});
