import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText, BottomSheetModal, Button } from '../../../../components/ui';
import { useTheme } from '../../../../theme';
import { getBookingLinkRequestQuoteOwnerHintCopy } from '../../constants/bookingLinkQuotePreviewCopy';

/**
 * Owner booking-link preview — explains why Request Quote does not open a customer flow.
 */
export function BookingLinkRequestQuoteOwnerHintSheet({ visible, onRequestClose }) {
  useTranslation();
  const { colors } = useTheme();
  const dismiss = onRequestClose ?? (() => {});
  const copy = getBookingLinkRequestQuoteOwnerHintCopy();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        hintRow: {
          alignItems: 'flex-start',
          backgroundColor: colors.shell,
          borderColor: colors.border,
          borderRadius: 14,
          borderWidth: 1,
          flexDirection: 'row',
          gap: 12,
          paddingHorizontal: 14,
          paddingVertical: 14,
        },
        hintTextCol: {
          flex: 1,
          minWidth: 0,
        },
        hintText: {
          color: colors.textMuted,
          fontSize: 15,
          lineHeight: 22,
        },
        footer: {
          marginTop: 20,
        },
      }),
    [colors],
  );

  return (
    <BottomSheetModal
      footer={
        <View style={styles.footer}>
          <Button
            fullWidth
            title={copy.dismissLabel}
            variant="secondary"
            onPress={dismiss}
          />
        </View>
      }
      sheetHeightPercent={42}
      title={copy.title}
      visible={visible}
      onRequestClose={dismiss}
    >
      <View style={styles.hintRow}>
        <Ionicons color={colors.textMuted} name="information-circle-outline" size={22} />
        <View style={styles.hintTextCol}>
          <AppText style={styles.hintText}>{copy.message}</AppText>
        </View>
      </View>
    </BottomSheetModal>
  );
}
