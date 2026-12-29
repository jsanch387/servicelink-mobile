import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { AppText } from '../../../../components/ui';

/**
 * Compact mobile-coverage row for Booking → Both (shop fields stay full).
 */
export function BookingLinkEditMobileAreaSummary({ coverageLabel, errorText, styles, onEdit }) {
  const { t } = useTranslation();
  return (
    <Pressable
      accessibilityHint={t(
        'bookingLink.editMobileAreaHint',
        'Opens Mobile to edit your service area',
      )}
      accessibilityLabel={t('bookingLink.editMobileArea', 'Edit mobile area')}
      accessibilityRole="button"
      onPress={onEdit}
    >
      {({ pressed }) => (
        <View style={[styles.bookingMobileSummary, pressed && styles.bookingMobileSummaryPressed]}>
          <View style={styles.bookingMobileSummaryHeader}>
            <View style={styles.bookingMobileSummaryLabelCol}>
              <AppText style={styles.bookingMobileSummaryLabel}>
                {t('bookingLink.mobileArea')}
              </AppText>
            </View>
            <View style={styles.bookingMobileSummaryEditCol}>
              <AppText style={styles.bookingMobileSummaryEdit}>{t('common.edit')}</AppText>
            </View>
          </View>
          <AppText style={styles.bookingMobileSummaryValue}>
            {coverageLabel || t('bookingLink.addServiceArea', 'Add a service area')}
          </AppText>
          {errorText ? (
            <AppText style={styles.bookingMobileSummaryError}>{errorText}</AppText>
          ) : null}
        </View>
      )}
    </Pressable>
  );
}
