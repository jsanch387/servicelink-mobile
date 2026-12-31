import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { FROSTED_ICON_WELL_SIZE, FrostedCard, SkeletonBox } from '../../../components/ui';

const BONE = 'rgba(0, 0, 0, 0.12)';

const ROW_WIDTHS = [
  { title: '48%', sub: '62%', amount: 64 },
  { title: '36%', sub: '54%', amount: 56 },
  { title: '44%', sub: '70%', amount: 72 },
  { title: '40%', sub: '50%', amount: 60 },
];

/**
 * Balance + list bones that match the loaded Transactions layout.
 */
export function PaymentsTransactionsSkeleton() {
  const { t } = useTranslation();
  return (
    <View
      accessibilityLabel={t('payments.loadingTransactions')}
      accessibilityRole="progressbar"
      accessible
      style={styles.stack}
      testID="payments-transactions"
    >
      <FrostedCard style={styles.balanceCard}>
        <SkeletonBox backgroundColor={BONE} borderRadius={6} height={13} pulse width={72} />
        <SkeletonBox
          backgroundColor={BONE}
          borderRadius={10}
          height={34}
          pulse
          style={{ marginTop: 10 }}
          width={168}
        />
        <View style={styles.pendingRow}>
          <View style={styles.pendingLabelCol}>
            <SkeletonBox backgroundColor={BONE} borderRadius={6} height={14} pulse width={88} />
          </View>
          <SkeletonBox backgroundColor={BONE} borderRadius={6} height={14} pulse width={64} />
        </View>
      </FrostedCard>

      <View style={styles.list}>
        <View style={styles.dayHead}>
          <SkeletonBox borderRadius={6} height={13} pulse width={56} />
        </View>
        {ROW_WIDTHS.map((widths) => (
          <View key={widths.title} style={styles.row}>
            <SkeletonBox
              borderRadius={8}
              height={FROSTED_ICON_WELL_SIZE}
              pulse
              width={FROSTED_ICON_WELL_SIZE}
            />
            <View style={styles.copy}>
              <SkeletonBox borderRadius={6} height={14} pulse width={widths.title} />
              <SkeletonBox
                borderRadius={6}
                height={12}
                pulse
                style={{ marginTop: 8 }}
                width={widths.sub}
              />
            </View>
            <SkeletonBox borderRadius={6} height={14} pulse width={widths.amount} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: 16,
  },
  balanceCard: {
    backgroundColor: '#ffffff',
  },
  pendingRow: {
    alignItems: 'center',
    borderTopColor: BONE,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    marginTop: 16,
    paddingTop: 14,
    width: '100%',
  },
  pendingLabelCol: {
    flex: 1,
    minWidth: 0,
  },
  list: {
    gap: 0,
  },
  dayHead: {
    paddingBottom: 4,
    paddingTop: 4,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingVertical: 13,
    width: '100%',
  },
  copy: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 12,
  },
});
