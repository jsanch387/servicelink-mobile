import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { AppText, SurfaceCard } from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { collectPlanBillablePrices, planPriceSticker } from '../utils/planPriceDisplay';

/**
 * Hub plan card — name, price sticker, subscriber count.
 * @param {object} props
 * @param {{
 *   id: string;
 *   name: string;
 *   offeredSchedules?: Array<{ priceCents?: number; count?: number; interval?: string }>;
 *   priceOptions?: Array<{ prices?: Array<{ priceCents?: number }> }>;
 *   subscriberCount?: number;
 * }} props.plan
 * @param {() => void} [props.onPress]
 */
export function SubscriptionPlanCard({ plan, onPress }) {
  const { colors } = useTheme();
  const sticker = useMemo(() => planPriceSticker(collectPlanBillablePrices(plan)), [plan]);
  const subscriberCount = Number(plan?.subscriberCount);
  const subscriberLabel =
    Number.isFinite(subscriberCount) && subscriberCount > 0
      ? `${subscriberCount} subscriber${subscriberCount === 1 ? '' : 's'}`
      : 'No subscribers yet';

  const styles = useMemo(
    () =>
      StyleSheet.create({
        press: {
          borderRadius: 16,
          width: '100%',
        },
        card: {
          gap: 10,
          marginBottom: 0,
          paddingHorizontal: 16,
          paddingVertical: 14,
          width: '100%',
        },
        topRow: {
          alignItems: 'flex-start',
          flexDirection: 'row',
          gap: 12,
          justifyContent: 'space-between',
        },
        nameCol: {
          flex: 1,
          minWidth: 0,
        },
        name: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 17,
          fontWeight: '700',
          letterSpacing: -0.3,
          lineHeight: 22,
        },
        priceRow: {
          alignItems: 'baseline',
          flexDirection: 'row',
          flexShrink: 0,
          marginTop: 1,
        },
        priceAmount: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 17,
          fontWeight: '700',
          letterSpacing: -0.25,
        },
        priceSuffix: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 12,
          fontWeight: '500',
        },
        startingCol: {
          alignItems: 'flex-end',
          flexShrink: 0,
        },
        startingLabel: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 11,
          fontWeight: '500',
          letterSpacing: -0.05,
          marginBottom: 2,
        },
        footer: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 8,
          marginTop: 2,
        },
        footerLabelCol: {
          flex: 1,
          minWidth: 0,
        },
        footerLabel: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 13,
          fontWeight: '500',
          letterSpacing: -0.1,
        },
      }),
    [colors],
  );

  const inner = (
    <SurfaceCard outlined padding="none" style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.nameCol}>
          <AppText numberOfLines={2} style={styles.name}>
            {plan.name}
          </AppText>
        </View>
        {sticker?.prefix ? (
          <View style={styles.startingCol}>
            <AppText style={styles.startingLabel}>{sticker.prefix}</AppText>
            <AppText style={styles.priceAmount}>{sticker.amount}</AppText>
          </View>
        ) : sticker ? (
          <View style={styles.priceRow}>
            <AppText style={styles.priceAmount}>{sticker.amount}</AppText>
            {sticker.suffix ? <AppText style={styles.priceSuffix}>{sticker.suffix}</AppText> : null}
          </View>
        ) : null}
      </View>

      <View style={styles.footer}>
        <View style={styles.footerLabelCol}>
          <AppText numberOfLines={1} style={styles.footerLabel}>
            {subscriberLabel}
          </AppText>
        </View>
        {onPress ? <Ionicons color={colors.textMuted} name="chevron-forward" size={18} /> : null}
      </View>
    </SurfaceCard>
  );

  if (!onPress) return inner;

  return (
    <TouchableOpacity
      accessibilityHint="Opens subscription details"
      accessibilityLabel={`Subscription ${plan.name}`}
      accessibilityRole="button"
      activeOpacity={0.92}
      style={styles.press}
      onPress={onPress}
    >
      {inner}
    </TouchableOpacity>
  );
}
