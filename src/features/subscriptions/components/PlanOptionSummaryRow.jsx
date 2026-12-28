import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, SurfaceCard } from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { formatVisitLengthLabel, optionPriceSummary } from '../utils/planFormDraft';

/**
 * One named price on the plan form. Opens the option editor.
 *
 * @param {object} props
 * @param {{ name?: string, durationHHmm?: string, prices?: Array<{ cadenceKey?: string, priceText?: string }> }} props.option
 * @param {() => void} props.onPress
 */
export function PlanOptionSummaryRow({ option, onPress }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const summary = optionPriceSummary(option?.prices);
  const duration = formatVisitLengthLabel(option?.durationHHmm);
  const addPrice = t('subscriptions.addAPrice', { defaultValue: 'Add a price' });
  const name = String(option?.name ?? '').trim() || t('subscriptions.option');

  const styles = useMemo(
    () =>
      StyleSheet.create({
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 12,
          minHeight: 72,
          paddingHorizontal: 16,
          paddingVertical: 12,
          width: '100%',
        },
        copy: {
          flex: 1,
          gap: 2,
          justifyContent: 'center',
          minWidth: 0,
        },
        name: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        duration: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 13,
          fontWeight: '500',
        },
        priceCol: {
          alignItems: 'flex-end',
          gap: 2,
          justifyContent: 'center',
          maxWidth: '46%',
        },
        amountRow: {
          alignItems: 'flex-end',
          flexDirection: 'row',
          gap: 4,
        },
        prefix: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 11,
          fontWeight: '500',
          letterSpacing: -0.05,
          marginBottom: 2,
        },
        amount: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        detail: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 13,
          fontWeight: '500',
        },
      }),
    [colors],
  );

  return (
    <SurfaceCard outlined padding="none">
      <Pressable
        accessibilityLabel={`${name}, ${duration}, ${summary?.prefix ? `${summary.prefix} ` : ''}${summary?.amount ?? addPrice}`}
        accessibilityRole="button"
        onPress={onPress}
      >
        {({ pressed }) => (
          <View style={[styles.row, pressed && { opacity: 0.72 }]}>
            <View style={styles.copy}>
              <AppText numberOfLines={1} style={styles.name}>
                {name}
              </AppText>
              <AppText numberOfLines={1} style={styles.duration}>
                {duration}
              </AppText>
            </View>
            <View style={styles.priceCol}>
              <View style={styles.amountRow}>
                {summary?.prefix ? (
                  <View>
                    <AppText style={styles.prefix}>{summary.prefix}</AppText>
                  </View>
                ) : null}
                <View>
                  <AppText numberOfLines={1} style={styles.amount}>
                    {summary?.amount ?? addPrice}
                  </AppText>
                </View>
              </View>
              {summary?.detail ? (
                <AppText numberOfLines={1} style={styles.detail}>
                  {summary.detail}
                </AppText>
              ) : null}
            </View>
          </View>
        )}
      </Pressable>
    </SurfaceCard>
  );
}
