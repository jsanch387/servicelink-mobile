import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { SkeletonBox, SurfaceCard } from '../../../components/ui';

function PriceCardSkeleton({ rows = 2 }) {
  return (
    <SurfaceCard padding="none" style={styles.card}>
      {Array.from({ length: rows }).map((_, index) => (
        <View key={index}>
          {index > 0 ? <View style={styles.hairline} /> : null}
          <View style={styles.row}>
            <View style={styles.rowText}>
              <SkeletonBox borderRadius={7} height={16} pulse width={index === 0 ? '42%' : '34%'} />
            </View>
            <SkeletonBox borderRadius={7} height={16} pulse width={52} />
          </View>
        </View>
      ))}
    </SurfaceCard>
  );
}

/**
 * Plan detail loading placeholder.
 */
export function SubscriptionPlanDetailSkeleton() {
  const { t } = useTranslation();
  return (
    <View
      accessibilityLabel={t('subscriptions.loadingPlanDetails', {
        defaultValue: 'Loading subscription details',
      })}
      accessibilityRole="progressbar"
      accessible
      style={styles.column}
    >
      <View style={styles.headerText}>
        <SkeletonBox borderRadius={8} height={28} pulse width="62%" />
        <SkeletonBox borderRadius={7} height={16} pulse style={styles.desc} width="88%" />
      </View>

      <View style={styles.section}>
        <SkeletonBox borderRadius={6} height={14} pulse width={96} />
        <PriceCardSkeleton />
      </View>

      <View style={styles.section}>
        <SkeletonBox borderRadius={6} height={14} pulse width={88} />
        <PriceCardSkeleton rows={1} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  column: {
    flexGrow: 1,
    gap: 28,
  },
  headerText: {
    minWidth: 0,
    width: '100%',
  },
  desc: {
    marginTop: 12,
  },
  section: {
    gap: 8,
  },
  card: {
    marginBottom: 0,
    overflow: 'hidden',
  },
  hairline: {
    backgroundColor: 'rgba(128,128,128,0.28)',
    height: StyleSheet.hairlineWidth,
    marginLeft: 16,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 16,
    width: '100%',
  },
  rowText: {
    flex: 1,
    minWidth: 0,
  },
});
