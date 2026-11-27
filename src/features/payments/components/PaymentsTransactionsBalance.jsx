import { StyleSheet, View } from 'react-native';
import { AppText, FrostedCard } from '../../../components/ui';
import { FONT_FAMILIES } from '../../../theme';

const INK = '#000000';
const INK_MUTED = 'rgba(0, 0, 0, 0.55)';
const RULE = 'rgba(0, 0, 0, 0.12)';

/**
 * Wallet-style Stripe balance: available is the hero, on the way sits underneath.
 * Solid white card with black type, inverted from the dark list.
 *
 * @param {{
 *   availableCaption: string;
 *   availableLabel: string;
 *   pendingCaption: string;
 *   pendingLabel: string;
 * }} props
 */
export function PaymentsTransactionsBalance({
  availableCaption,
  availableLabel,
  pendingCaption,
  pendingLabel,
}) {
  return (
    <FrostedCard style={styles.card}>
      <View style={styles.hero}>
        <AppText style={styles.caption}>{availableCaption}</AppText>
        <AppText style={styles.available}>{availableLabel}</AppText>
      </View>
      <View style={styles.pendingRow}>
        <View style={styles.pendingLabelCol}>
          <AppText style={styles.pendingCaption}>{pendingCaption}</AppText>
        </View>
        <View style={styles.pendingAmountCol}>
          <AppText style={styles.pendingValue}>{pendingLabel}</AppText>
        </View>
      </View>
    </FrostedCard>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
  },
  hero: {
    gap: 6,
  },
  caption: {
    color: INK_MUTED,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  available: {
    color: INK,
    fontFamily: FONT_FAMILIES.bold,
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: -1.1,
    lineHeight: 40,
  },
  pendingRow: {
    alignItems: 'center',
    borderTopColor: RULE,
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
  pendingAmountCol: {
    flexShrink: 0,
  },
  pendingCaption: {
    color: INK_MUTED,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: 14,
    fontWeight: '500',
  },
  pendingValue: {
    color: INK,
    fontFamily: FONT_FAMILIES.bold,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
});
