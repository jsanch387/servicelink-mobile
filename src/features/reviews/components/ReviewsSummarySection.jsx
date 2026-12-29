import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { REVIEW_STAR_COLOR } from '../constants';
import { StarRating } from './StarRating';

/**
 * Flat rating summary (no card shell). Used on booking-link Reviews tab and inside {@link ReviewsSummaryCard}.
 *
 * @param {{ averageRating: number; totalCount: number; breakdown: { stars: number; percent: number }[]; showBreakdownDivider?: boolean; compact?: boolean; collapsible?: boolean }} props
 */
export function ReviewsSummarySection({
  averageRating,
  totalCount,
  breakdown,
  showBreakdownDivider = true,
  compact = false,
  collapsible = false,
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const showBreakdown = !collapsible || expanded;

  const averageLabel = useMemo(() => averageRating.toFixed(1), [averageRating]);

  const reviewCountLabel = useMemo(
    () =>
      t('reviews.reviewCount', {
        count: totalCount,
        defaultValue: totalCount === 1 ? '{{count}} review' : '{{count}} reviews',
      }),
    [t, totalCount],
  );

  const styles = useMemo(
    () =>
      StyleSheet.create({
        topRow: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 16,
        },
        average: {
          color: colors.text,
          fontSize: compact ? 32 : 40,
          fontWeight: '700',
          letterSpacing: -1,
          lineHeight: compact ? 36 : 44,
        },
        starsBlock: {
          flex: 1,
          gap: 6,
          minWidth: 0,
        },
        chevronCol: {
          alignItems: 'center',
          justifyContent: 'center',
          width: 22,
        },
        pressed: {
          opacity: 0.7,
        },
        count: {
          color: colors.textMuted,
          fontSize: compact ? 13 : 14,
          fontWeight: '500',
        },
        divider: {
          backgroundColor: colors.border,
          height: 1,
          marginVertical: 18,
        },
        breakdown: {
          gap: 10,
          marginTop: showBreakdownDivider ? 0 : 18,
        },
        breakdownRow: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 10,
        },
        starLabel: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '600',
          textAlign: 'right',
          width: 14,
        },
        barTrack: {
          backgroundColor: colors.border,
          borderRadius: 4,
          flex: 1,
          height: 8,
          overflow: 'hidden',
        },
        barFill: {
          backgroundColor: REVIEW_STAR_COLOR,
          borderRadius: 4,
          height: '100%',
        },
        percentLabel: {
          color: colors.textMuted,
          fontSize: 12,
          fontWeight: '600',
          textAlign: 'right',
          width: 36,
        },
      }),
    [colors, compact, showBreakdownDivider],
  );

  const summaryRow = ({ pressed = false } = {}) => (
    <View style={[styles.topRow, pressed && styles.pressed]}>
      <AppText style={styles.average}>{averageLabel}</AppText>
      <View style={styles.starsBlock}>
        <StarRating rating={averageRating} size={compact ? 16 : 18} gap={3} />
        <AppText style={styles.count}>{reviewCountLabel}</AppText>
      </View>
      {collapsible ? (
        <View style={styles.chevronCol}>
          <Ionicons
            color={colors.textMuted}
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={18}
          />
        </View>
      ) : null}
    </View>
  );

  return (
    <View>
      {collapsible ? (
        <Pressable
          accessibilityLabel={t('reviews.ratingBreakdown', { defaultValue: 'Rating breakdown' })}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={() => setExpanded((open) => !open)}
        >
          {({ pressed }) => summaryRow({ pressed })}
        </Pressable>
      ) : (
        summaryRow()
      )}

      {showBreakdown && showBreakdownDivider ? <View style={styles.divider} /> : null}

      {showBreakdown ? (
        <View style={styles.breakdown}>
          {breakdown.map((row) => (
            <View key={row.stars} style={styles.breakdownRow}>
              <AppText style={styles.starLabel}>{row.stars}</AppText>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${row.percent}%` }]} />
              </View>
              <AppText style={styles.percentLabel}>{row.percent}%</AppText>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
