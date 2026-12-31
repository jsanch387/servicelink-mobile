import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText, SurfaceCard } from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import {
  cadenceKeyFromParts,
  formatCadenceLabel,
  formatPlanPriceCents,
  sortSchedules,
} from '../constants/planCadence';
import { formatVisitLengthLabel } from '../utils/planFormDraft';
import { durationHHmmFromMinutes } from '../utils/planPriceOptionsDraft';

function visitLabel(minutes) {
  const mins = Math.max(0, Math.round(Number(minutes)) || 0);
  if (mins <= 0) return '';
  return formatVisitLengthLabel(durationHHmmFromMinutes(mins));
}

function scheduleCount(row) {
  return Number(row?.count ?? row?.intervalCount) || 1;
}

function scheduleInterval(row) {
  return row?.interval ?? row?.intervalUnit ?? 'month';
}

/**
 * Read-only prices. One price is a single card. Each named option is its own card.
 *
 * @param {{ plan: object }} props
 */
export function PlanDetailPrices({ plan }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const named = Array.isArray(plan?.priceOptions)
    ? plan.priceOptions.filter((option) => String(option?.name ?? '').trim())
    : [];
  const schedules = useMemo(
    () => sortSchedules(plan?.offeredSchedules ?? plan?.cadenceOptions),
    [plan?.cadenceOptions, plan?.offeredSchedules],
  );
  const onePriceLength = named.length > 0 ? '' : visitLabel(plan?.visitDurationMinutes);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        stack: {
          gap: 10,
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
        labelCol: {
          flex: 1,
          justifyContent: 'center',
          minWidth: 0,
        },
        label: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 16,
          fontWeight: '500',
          letterSpacing: -0.2,
        },
        optionName: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        valueCol: {
          alignItems: 'flex-end',
          flexShrink: 0,
          justifyContent: 'center',
          maxWidth: '46%',
        },
        value: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        muted: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 14,
          fontWeight: '500',
        },
        hairline: {
          backgroundColor: colors.border,
          height: StyleSheet.hairlineWidth,
          marginLeft: 16,
        },
        empty: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 15,
          fontWeight: '500',
          lineHeight: 21,
        },
      }),
    [colors],
  );

  const renderPrice = (row, index) => {
    const count = scheduleCount(row);
    const interval = scheduleInterval(row);
    return (
      <View key={row.id || row.cadenceKey || `${interval}-${count}-${index}`}>
        {index > 0 ? <View style={styles.hairline} /> : null}
        <View style={styles.row}>
          <View style={styles.labelCol}>
            <AppText numberOfLines={1} style={styles.label}>
              {formatCadenceLabel(cadenceKeyFromParts(count, interval))}
            </AppText>
          </View>
          <View style={styles.valueCol}>
            <AppText numberOfLines={1} style={styles.value}>
              {formatPlanPriceCents(row.priceCents)}
            </AppText>
          </View>
        </View>
      </View>
    );
  };

  if (named.length > 0) {
    return (
      <View style={styles.stack}>
        {named.map((option) => {
          const prices = sortSchedules(option.prices);
          const length = visitLabel(option.visitDurationMinutes);
          return (
            <SurfaceCard key={option.id || option.name} outlined padding="none" style={styles.card}>
              <View style={styles.row}>
                <View style={styles.labelCol}>
                  <AppText numberOfLines={1} style={styles.optionName}>
                    {option.name}
                  </AppText>
                </View>
                {length ? (
                  <View style={styles.valueCol}>
                    <AppText numberOfLines={1} style={styles.muted}>
                      {length}
                    </AppText>
                  </View>
                ) : null}
              </View>
              {prices.length > 0 ? <View style={styles.hairline} /> : null}
              {prices.map(renderPrice)}
            </SurfaceCard>
          );
        })}
      </View>
    );
  }

  if (schedules.length === 0 && !onePriceLength) {
    return (
      <AppText style={styles.empty}>
        {t('subscriptions.noPricesYet', { defaultValue: 'No prices yet.' })}
      </AppText>
    );
  }

  return (
    <SurfaceCard outlined padding="none" style={styles.card}>
      {onePriceLength ? (
        <View style={styles.row}>
          <View style={styles.labelCol}>
            <AppText style={styles.label}>
              {t('subscriptions.visitLength', { defaultValue: 'Visit length' })}
            </AppText>
          </View>
          <View style={styles.valueCol}>
            <AppText numberOfLines={1} style={styles.value}>
              {onePriceLength}
            </AppText>
          </View>
        </View>
      ) : null}
      {onePriceLength && schedules.length > 0 ? <View style={styles.hairline} /> : null}
      {schedules.map(renderPrice)}
    </SurfaceCard>
  );
}
