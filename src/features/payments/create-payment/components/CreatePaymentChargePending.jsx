import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText, EchoBarsLoader } from '../../../../components/ui';
import { useTheme } from '../../../../theme';

/**
 * Full-screen echo bars while walk-up Charge opens Apple Tap to Pay.
 *
 * @param {{
 *   phase?: 'idle' | 'loading_intent' | 'intent_error' | 'preparing' | 'processing' | 'success' | 'error';
 *   readerWasWarm?: boolean;
 * }} props
 */
export function CreatePaymentChargePending({ phase = 'preparing', readerWasWarm = false }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const statusLine =
    phase === 'processing'
      ? t('tapToPay.processing')
      : readerWasWarm
        ? t('tapToPay.preparingWarm')
        : t('tapToPay.preparingCold');

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          alignItems: 'center',
          flex: 1,
          justifyContent: 'center',
          paddingHorizontal: 32,
        },
        status: {
          color: colors.textSecondary,
          fontSize: 15,
          fontWeight: '600',
          letterSpacing: -0.1,
          marginTop: 16,
          textAlign: 'center',
        },
      }),
    [colors],
  );

  return (
    <View style={styles.root} testID="create-payment-charge-pending">
      <EchoBarsLoader accessibilityLabel={statusLine} color={colors.text} size="large" />
      <AppText style={styles.status}>{statusLine}</AppText>
    </View>
  );
}
