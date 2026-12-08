import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui';
import {
  formatServiceDurationSelectLabel,
  minutesToServiceDurationHHmm,
} from '../../../components/ui/durationTime';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { formatPlanPriceCents, sortSchedules } from '../constants/planCadence';
import { formatCadencePriceSuffix, formatPlanScheduleLabel } from '../utils/planPriceDisplay';

function durationLabel(minutes) {
  const mins = Math.max(0, Math.round(Number(minutes)) || 0);
  if (mins <= 0) return '';
  return formatServiceDurationSelectLabel(minutesToServiceDurationHHmm(mins));
}

function scheduleCount(row) {
  return Number(row?.count ?? row?.intervalCount) || 1;
}

function scheduleInterval(row) {
  return row?.interval ?? row?.intervalUnit ?? 'month';
}

/**
 * Pricing block on plan detail. Named options are grouped. A one-price plan
 * lists each schedule with its cadence suffix.
 *
 * @param {{ plan: object }} props
 */
export function PlanDetailPrices({ plan }) {
  const { colors } = useTheme();
  const named = Array.isArray(plan?.priceOptions)
    ? plan.priceOptions.filter((option) => String(option?.name ?? '').trim())
    : [];
  const schedules = useMemo(
    () => sortSchedules(plan?.offeredSchedules ?? plan?.cadenceOptions),
    [plan?.cadenceOptions, plan?.offeredSchedules],
  );

  const styles = useMemo(
    () =>
      StyleSheet.create({
        empty: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 14,
          fontWeight: '500',
          lineHeight: 21,
        },
        group: {
          paddingTop: 4,
        },
        groupGap: {
          marginTop: 8,
          paddingTop: 12,
        },
        groupRule: {
          backgroundColor: colors.border,
          height: StyleSheet.hairlineWidth,
          marginBottom: 12,
        },
        optionHeader: {
          alignItems: 'center',
          flexDirection: 'row',
          width: '100%',
        },
        optionNameCol: {
          flex: 1,
          minWidth: 0,
        },
        optionName: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        optionDurationCol: {
          flexShrink: 0,
          marginLeft: 12,
        },
        optionDuration: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 13,
          fontWeight: '500',
        },
        priceRow: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 12,
          paddingVertical: 10,
          width: '100%',
        },
        priceIconCol: {
          alignItems: 'center',
          height: 22,
          justifyContent: 'center',
          width: 22,
        },
        priceCadenceCol: {
          flex: 1,
          minWidth: 0,
        },
        priceCadence: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 16,
          fontWeight: '500',
          letterSpacing: -0.2,
        },
        amountWrap: {
          alignItems: 'baseline',
          flexDirection: 'row',
          flexShrink: 0,
        },
        priceAmount: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 16,
          fontWeight: '700',
          letterSpacing: -0.25,
        },
        priceSuffix: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 13,
          fontWeight: '500',
          marginLeft: 2,
        },
        rowRule: {
          backgroundColor: colors.border,
          height: StyleSheet.hairlineWidth,
          marginLeft: 34,
        },
      }),
    [colors],
  );

  const renderPrice = (row, index) => {
    const count = scheduleCount(row);
    const interval = scheduleInterval(row);
    const suffix = named.length > 0 ? '' : formatCadencePriceSuffix(count, interval);
    return (
      <View key={row.id || row.cadenceKey || `${interval}-${count}-${index}`}>
        {index > 0 ? <View style={styles.rowRule} /> : null}
        <View style={styles.priceRow}>
          <View style={styles.priceIconCol}>
            <Ionicons color={colors.accentMuted} name="repeat-outline" size={18} />
          </View>
          <View style={styles.priceCadenceCol}>
            <AppText numberOfLines={1} style={styles.priceCadence}>
              {formatPlanScheduleLabel(count, interval)}
            </AppText>
          </View>
          <View style={styles.amountWrap}>
            <AppText style={styles.priceAmount}>{formatPlanPriceCents(row.priceCents)}</AppText>
            {suffix ? <AppText style={styles.priceSuffix}>{suffix}</AppText> : null}
          </View>
        </View>
      </View>
    );
  };

  if (named.length > 0) {
    return (
      <View>
        {named.map((option, index) => {
          const prices = sortSchedules(option.prices);
          const length = durationLabel(option.visitDurationMinutes);
          return (
            <View
              key={option.id || option.name}
              style={index === 0 ? styles.group : styles.groupGap}
            >
              {index > 0 ? <View style={styles.groupRule} /> : null}
              <View style={styles.optionHeader}>
                <View style={styles.optionNameCol}>
                  <AppText numberOfLines={1} style={styles.optionName}>
                    {option.name}
                  </AppText>
                </View>
                {length ? (
                  <View style={styles.optionDurationCol}>
                    <AppText style={styles.optionDuration}>{length}</AppText>
                  </View>
                ) : null}
              </View>
              {prices.map(renderPrice)}
            </View>
          );
        })}
      </View>
    );
  }

  if (schedules.length === 0) {
    return <AppText style={styles.empty}>No prices yet.</AppText>;
  }

  return <View>{schedules.map(renderPrice)}</View>;
}
