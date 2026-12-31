import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText, Button } from '../../../../components/ui';
import { useTheme } from '../../../../theme';
import { getCompleteVisitReceiptContactCopy } from '../constants/completeVisitReceiptEmailCopy';

/**
 * Tap to Pay receipt contact prompt — sits below the Payment card when neither
 * email nor phone is on the booking.
 *
 * @param {{ onPressAddContact: () => void }} props
 */
export function CompleteVisitReceiptEmailNotice({ onPressAddContact }) {
  useTranslation();
  const copy = getCompleteVisitReceiptContactCopy();
  const { colors, isDark } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : colors.cardSurface,
          borderColor: isDark ? 'rgba(255,255,255,0.12)' : colors.border,
          borderRadius: 14,
          borderWidth: 1,
          gap: 8,
          marginTop: -6,
          paddingHorizontal: 12,
          paddingVertical: 11,
        },
        headerRow: {
          alignItems: 'center',
          columnGap: 8,
          flexDirection: 'row',
        },
        iconWrap: {
          alignItems: 'center',
          backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : colors.shell,
          borderRadius: 8,
          height: 30,
          justifyContent: 'center',
          width: 30,
        },
        textWrap: {
          flex: 1,
          gap: 1,
          minWidth: 0,
        },
        title: {
          color: colors.text,
          fontSize: 14,
          fontWeight: '700',
          letterSpacing: -0.1,
          lineHeight: 18,
        },
        detail: {
          color: colors.textMuted,
          fontSize: 11,
          fontWeight: '500',
          lineHeight: 14,
        },
      }),
    [colors, isDark],
  );

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.iconWrap}>
          <Ionicons color={colors.textMuted} name="person-outline" size={16} />
        </View>
        <View style={styles.textWrap}>
          <AppText style={styles.title}>{copy.needed}</AppText>
          <AppText style={styles.detail}>{copy.ctaDetail}</AppText>
        </View>
      </View>
      <Button fullWidth title={copy.addLink} variant="secondary" onPress={onPressAddContact} />
    </View>
  );
}
