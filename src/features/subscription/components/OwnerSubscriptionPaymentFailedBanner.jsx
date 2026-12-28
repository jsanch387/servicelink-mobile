import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, SurfaceCard } from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { getOwnerPaymentFailedNoticeCopy } from '../constants/ownerPaymentFailedCopy';

/**
 * Home heads-up: billed Pro payment failed. Dismissible; no in-app checkout.
 *
 * @param {{ onDismiss: () => void }} props
 */
export function OwnerSubscriptionPaymentFailedBanner({ onDismiss }) {
  const { t } = useTranslation();
  const copy = getOwnerPaymentFailedNoticeCopy();
  const { colors, isDark } = useTheme();
  const iconColor = isDark ? '#FBBF24' : '#B45309';

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          alignSelf: 'stretch',
          backgroundColor: isDark ? 'rgba(245, 158, 11, 0.12)' : 'rgba(245, 158, 11, 0.10)',
          borderColor: isDark ? 'rgba(245, 158, 11, 0.38)' : 'rgba(217, 119, 6, 0.28)',
          overflow: 'hidden',
          padding: 0,
        },
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          paddingHorizontal: 12,
          paddingVertical: 10,
          width: '100%',
        },
        iconBadge: {
          alignItems: 'center',
          backgroundColor: isDark ? 'rgba(245, 158, 11, 0.16)' : 'rgba(255, 255, 255, 0.72)',
          borderColor: isDark ? 'rgba(245, 158, 11, 0.32)' : 'rgba(217, 119, 6, 0.18)',
          borderRadius: 10,
          borderWidth: StyleSheet.hairlineWidth,
          height: 34,
          justifyContent: 'center',
          width: 34,
        },
        copy: {
          flex: 1,
          gap: 2,
          minWidth: 0,
          paddingHorizontal: 10,
        },
        title: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 13,
          fontWeight: '600',
          letterSpacing: -0.12,
          lineHeight: 17,
        },
        body: {
          color: colors.textMuted,
          fontSize: 11,
          fontWeight: '500',
          lineHeight: 15,
        },
        dismissCol: {
          alignItems: 'center',
          height: 32,
          justifyContent: 'center',
          width: 32,
        },
        dismissPressed: {
          opacity: 0.55,
        },
      }),
    [colors, isDark],
  );

  return (
    <SurfaceCard
      accessibilityRole="alert"
      outlined
      padding="none"
      style={styles.card}
      testID="owner-subscription-payment-failed-notice"
    >
      <View style={styles.row}>
        <View style={styles.iconBadge}>
          <Ionicons color={iconColor} name="card-outline" size={18} />
        </View>
        <View style={styles.copy}>
          <AppText includeFontPadding={false} style={styles.title}>
            {copy.title}
          </AppText>
          <AppText includeFontPadding={false} style={styles.body}>
            {copy.body}
          </AppText>
        </View>
        <Pressable
          accessibilityHint={t('bookings.complete.hidesThisNotice')}
          accessibilityLabel={copy.dismissLabel}
          accessibilityRole="button"
          hitSlop={8}
          onPress={onDismiss}
        >
          {({ pressed }) => (
            <View style={[styles.dismissCol, pressed && styles.dismissPressed]}>
              <Ionicons color={colors.textMuted} name="close" size={18} />
            </View>
          )}
        </Pressable>
      </View>
    </SurfaceCard>
  );
}
