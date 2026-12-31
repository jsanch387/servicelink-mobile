import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, SurfaceCard } from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';

/**
 * Who is on this plan. Opens the subscriber list when anyone is on it.
 *
 * @param {object} props
 * @param {number} [props.activeCount]
 * @param {number} [props.canceledCount]
 * @param {() => void} props.onPress
 */
export function PlanSubscribersSummary({ activeCount = 0, canceledCount = 0, onPress }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const active = Math.max(0, Math.round(Number(activeCount)) || 0);
  const canceled = Math.max(0, Math.round(Number(canceledCount)) || 0);
  const isEmpty = active === 0 && canceled === 0;
  const detail = isEmpty
    ? t('subscriptions.noSubscribersYet')
    : [
        active > 0
          ? t('subscriptions.activeCount', {
              count: active,
              defaultValue: '{{count}} active',
            })
          : null,
        canceled > 0
          ? t('subscriptions.canceledCount', {
              count: canceled,
              defaultValue: '{{count}} canceled',
            })
          : null,
      ]
        .filter(Boolean)
        .join(', ');

  const styles = useMemo(
    () =>
      StyleSheet.create({
        label: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 14,
          fontWeight: '500',
          letterSpacing: -0.1,
          marginBottom: 8,
        },
        card: {
          overflow: 'hidden',
        },
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 12,
          minHeight: 52,
          paddingHorizontal: 16,
          width: '100%',
        },
        pressed: {
          backgroundColor: colors.buttonGhostPressed,
        },
        copy: {
          flex: 1,
          justifyContent: 'center',
          minWidth: 0,
        },
        title: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 16,
          fontWeight: '500',
          letterSpacing: -0.2,
        },
        quiet: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 16,
          fontWeight: '500',
          letterSpacing: -0.2,
        },
        chevron: {
          alignItems: 'center',
          justifyContent: 'center',
          width: 22,
        },
      }),
    [colors],
  );

  return (
    <View>
      <AppText style={styles.label}>{t('subscriptions.hubSubscribers')}</AppText>
      <SurfaceCard outlined padding="none" style={styles.card}>
        {isEmpty ? (
          <View style={styles.row}>
            <View style={styles.copy}>
              <AppText style={styles.quiet}>{detail}</AppText>
            </View>
          </View>
        ) : (
          <Pressable
            accessibilityHint={t('subscriptions.opensEveryone', {
              defaultValue: 'Opens everyone on this subscription',
            })}
            accessibilityLabel={`${t('subscriptions.hubSubscribers')}, ${detail}`}
            accessibilityRole="button"
            onPress={onPress}
          >
            {({ pressed }) => (
              <View style={[styles.row, pressed && styles.pressed]}>
                <View style={styles.copy}>
                  <AppText numberOfLines={1} style={styles.title}>
                    {detail}
                  </AppText>
                </View>
                <View style={styles.chevron}>
                  <Ionicons color={colors.textMuted} name="chevron-forward" size={18} />
                </View>
              </View>
            )}
          </Pressable>
        )}
      </SurfaceCard>
    </View>
  );
}
