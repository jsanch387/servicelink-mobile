import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { AppText, SurfaceCard } from '../../../../components/ui';
import { BookingImage } from '../../components/BookingImage';

export function BookingLinkEditLogoSection({ styles, colors, logoDisplayUri, onLogoPhotoPress }) {
  const { t } = useTranslation();
  return (
    <View style={styles.logoSection}>
      <AppText style={styles.sectionTitle}>
        {t('bookingLink.businessLogo')}
      </AppText>
      <AppText style={styles.sectionBody}>
        {t('bookingLink.shownNextToName')}
      </AppText>

      <SurfaceCard outlined padding="sm" style={styles.logoSurfaceCard}>
        <Pressable
          accessibilityHint={t('bookingLink.chooseOrReplaceLogo', 'Choose or replace your logo')}
          accessibilityLabel={t('bookingLink.yourLogo')}
          accessibilityRole="button"
          onPress={onLogoPhotoPress}
          style={({ pressed }) => [
            styles.logoCardPressable,
            pressed ? styles.logoCardPressed : null,
          ]}
        >
          <View style={styles.logoCardRow}>
            <View style={styles.logoPreviewWrap}>
              {logoDisplayUri ? (
                <BookingImage
                  resizeMode="cover"
                  source={logoDisplayUri}
                  style={styles.logoPreviewImage}
                  variant="logo"
                />
              ) : (
                <Ionicons name="business-outline" size={24} color={colors.textMuted} />
              )}
            </View>

            <View style={styles.logoInfo}>
              <AppText style={styles.logoTitle}>{t('bookingLink.yourLogo')}</AppText>
              <AppText style={styles.logoSubtitle}>
                {logoDisplayUri
                  ? t('bookingLink.tapToChange', 'Tap to change')
                  : t('bookingLink.tapToAdd', 'Tap to add')}
              </AppText>
            </View>

            <View style={styles.logoAction} pointerEvents="none">
              <Ionicons name="cloud-upload-outline" size={18} color={colors.textSecondary} />
            </View>
          </View>
        </Pressable>
      </SurfaceCard>
    </View>
  );
}
