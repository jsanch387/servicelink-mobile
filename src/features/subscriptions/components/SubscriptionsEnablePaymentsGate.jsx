import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText, Button, SurfaceCard } from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { getSubscriptionsPaymentsOffCopy } from '../constants/setupCopy';

/**
 * Pro + Connect ready, but ServiceLink payments still off — same gate pattern as Payments.
 *
 * @param {object} props
 * @param {() => void} props.onEnablePress
 * @param {boolean} [props.loading]
 */
export function SubscriptionsEnablePaymentsGate({ onEnablePress, loading = false }) {
  const { t } = useTranslation();
  const copy = getSubscriptionsPaymentsOffCopy();
  const { colors } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          gap: 14,
        },
        connectedRow: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 10,
          paddingHorizontal: 2,
        },
        connectedTitle: {
          color: colors.text,
          flex: 1,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 15,
          fontWeight: '500',
        },
        gateCard: {
          gap: 12,
        },
        gateTitle: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 18,
          letterSpacing: -0.3,
          lineHeight: 24,
        },
        gateBody: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 14,
          fontWeight: '500',
          lineHeight: 20,
        },
      }),
    [colors],
  );

  return (
    <View style={styles.root} testID="subscriptions-enable-payments-gate">
      <View style={styles.connectedRow}>
        <Ionicons color="#22c55e" name="checkmark-circle" size={22} />
        <AppText style={styles.connectedTitle}>{copy.connected}</AppText>
      </View>

      <SurfaceCard outlined padding="md" style={styles.gateCard}>
        <AppText style={styles.gateTitle}>{copy.title}</AppText>
        <AppText style={styles.gateBody}>{copy.body}</AppText>
        <Button
          disabled={loading}
          fullWidth
          labelColor="#0b0c0f"
          title={
            loading
              ? t('subscriptions.enabling', { defaultValue: 'Enabling…' })
              : copy.cta
          }
          variant="surfaceLight"
          onPress={onEnablePress}
        />
      </SurfaceCard>
    </View>
  );
}
