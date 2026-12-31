import { StyleSheet, Switch, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, SurfaceCard } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { paymentTextStyles } from '../constants/paymentTypography';

/**
 * Global “accept payments on ServiceLink” toggle (layout matches web payment settings).
 */
export function PaymentAcceptServicelinkCard({ value, onValueChange }) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  const title = t('payments.acceptOnServiceLink');
  const hint = value ? t('payments.checkoutOnHint') : t('payments.checkoutOffHint');

  return (
    <SurfaceCard style={styles.card}>
      <View style={styles.row}>
        <View style={styles.textWrap}>
          <AppText style={[paymentTextStyles.toggleTitle, { color: colors.text }]}>{title}</AppText>
          <AppText style={[paymentTextStyles.toggleHint, { color: colors.textMuted }]}>
            {hint}
          </AppText>
        </View>
        <Switch
          accessibilityLabel={value ? t('payments.checkoutOn') : t('payments.checkoutOff')}
          thumbColor={value ? '#f8fafc' : '#f4f4f5'}
          trackColor={{ false: colors.borderStrong, true: '#10b981' }}
          value={value}
          onValueChange={onValueChange}
        />
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 0,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  textWrap: {
    flex: 1,
    minWidth: 0,
    paddingRight: 12,
  },
});
