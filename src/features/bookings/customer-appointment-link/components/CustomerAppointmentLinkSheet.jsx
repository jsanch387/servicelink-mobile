import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, StyleSheet, View, useWindowDimensions } from 'react-native';
import { AppText, BottomSheetModal, Button } from '../../../../components/ui';
import { useTheme } from '../../../../theme';

const PREVIEW_SOURCE = require('../../../../../assets/images/customer-appointment-page.jpg');
const PREVIEW_ASPECT = 729 / 1024;
const SHEET_HORIZONTAL_PADDING = 32;

/**
 * Launch sheet for the customer appointment link. Design preview: shown on every app open.
 *
 * @param {{
 *   visible: boolean;
 *   onDismiss: () => void;
 * }} props
 */
export function CustomerAppointmentLinkSheet({ visible, onDismiss }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const previewWidth = Math.round(windowWidth - SHEET_HORIZONTAL_PADDING);
  const previewImageHeight = Math.round(previewWidth / PREVIEW_ASPECT);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        body: {
          flexGrow: 1,
          paddingTop: 8,
        },
        title: {
          color: colors.text,
          fontSize: 22,
          fontWeight: '700',
          letterSpacing: -0.4,
          lineHeight: 26,
        },
        copy: {
          color: colors.textMuted,
          fontSize: 15,
          fontWeight: '400',
          letterSpacing: -0.15,
          lineHeight: 21,
          marginTop: 4,
        },
        previewStage: {
          alignItems: 'center',
          flexGrow: 1,
          justifyContent: 'flex-end',
          paddingBottom: 0,
          paddingTop: 20,
        },
        previewShell: {
          backgroundColor: '#f3f0ea',
          borderColor: colors.borderStrong,
          borderRadius: 16,
          borderWidth: 1,
          overflow: 'hidden',
          width: previewWidth,
        },
        previewImage: {
          height: previewImageHeight,
          width: previewWidth,
        },
        footer: {
          marginTop: -4,
          paddingTop: 0,
        },
      }),
    [colors, previewImageHeight, previewWidth],
  );

  return (
    <BottomSheetModal
      footer={
        <View style={styles.footer}>
          <Button
            accessibilityLabel={t('common.gotIt')}
            fullWidth
            title={t('common.gotIt')}
            variant="secondary"
            onPress={onDismiss}
          />
        </View>
      }
      pageSheet={false}
      sheetHeightPercent={86}
      showCloseButton={false}
      showHeaderDivider={false}
      stickyFooter
      visible={visible}
      onRequestClose={onDismiss}
    >
      <View style={styles.body}>
        <AppText accessibilityRole="header" style={styles.title}>
          {t('bookings.customerAppointmentLinkTitle')}
        </AppText>
        <AppText style={styles.copy}>{t('bookings.customerAppointmentLinkBody')}</AppText>
        <View
          accessibilityLabel={t('bookings.customerAppointmentLinkPreviewA11y')}
          style={styles.previewStage}
        >
          <View style={styles.previewShell}>
            <Image
              accessibilityIgnoresInvertColors
              resizeMode="contain"
              source={PREVIEW_SOURCE}
              style={styles.previewImage}
            />
          </View>
        </View>
      </View>
    </BottomSheetModal>
  );
}
