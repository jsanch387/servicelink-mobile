import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { AppText, SurfaceCard } from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';

/**
 * Hub plan card — name and active subscribers. Prices stay on the detail screen.
 * @param {object} props
 * @param {{ id: string; name: string; subscriberCount?: number }} props.plan
 * @param {() => void} [props.onPress]
 */
export function SubscriptionPlanCard({ plan, onPress }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const subscriberCount = Number(plan?.subscriberCount);
  const count = Number.isFinite(subscriberCount) && subscriberCount > 0 ? subscriberCount : 0;
  const subscriberLabel =
    count === 0
      ? t('subscriptions.noActive')
      : count === 1
        ? t('subscriptions.activeSubscriber_one', {
            count,
            defaultValue: '{{count}} active subscriber',
          })
        : t('subscriptions.activeSubscriber_other', {
            count,
            defaultValue: '{{count}} active subscribers',
          });

  const styles = useMemo(
    () =>
      StyleSheet.create({
        press: {
          borderRadius: 16,
          width: '100%',
        },
        card: {
          marginBottom: 0,
          paddingHorizontal: 16,
          paddingVertical: 14,
          width: '100%',
        },
        nameRow: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 12,
          width: '100%',
        },
        nameCol: {
          flex: 1,
          justifyContent: 'center',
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
        meta: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 13,
          fontWeight: '500',
          letterSpacing: -0.1,
          marginTop: 10,
        },
        chevron: {
          alignItems: 'center',
          justifyContent: 'center',
          width: 22,
        },
      }),
    [colors],
  );

  const inner = (
    <SurfaceCard outlined padding="none" style={styles.card}>
      <View style={styles.nameRow}>
        <View style={styles.nameCol}>
          <AppText numberOfLines={2} style={styles.name}>
            {plan.name}
          </AppText>
        </View>
        {onPress ? (
          <View style={styles.chevron}>
            <Ionicons color={colors.textMuted} name="chevron-forward" size={18} />
          </View>
        ) : null}
      </View>
      <AppText numberOfLines={1} style={styles.meta}>
        {subscriberLabel}
      </AppText>
    </SurfaceCard>
  );

  if (!onPress) return inner;

  return (
    <TouchableOpacity
      accessibilityHint={t('subscriptions.opensPlanDetails', {
        defaultValue: 'Opens subscription details',
      })}
      accessibilityLabel={t('subscriptions.subscriptionPlanA11y', {
        name: plan.name,
        subscribers: subscriberLabel,
        defaultValue: `Subscription ${plan.name}, ${subscriberLabel}`,
      })}
      accessibilityRole="button"
      activeOpacity={0.92}
      style={styles.press}
      onPress={onPress}
    >
      {inner}
    </TouchableOpacity>
  );
}
