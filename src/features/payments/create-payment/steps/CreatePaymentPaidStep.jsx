import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Button, SuccessMoment } from '../../../../components/ui';
import { SCREEN_GUTTER } from '../../../../constants/layout';

export function CreatePaymentPaidStep({ footerPadding, onDone }) {
  const { t } = useTranslation();
  return (
    <View style={[styles.root, { paddingBottom: footerPadding }]} testID="create-payment-paid">
      <View style={styles.moment}>
        <SuccessMoment
          body={t('payments.paymentWentThrough')}
          centered
          iconAccessibilityLabel={t('payments.yourePaid')}
          title={t('payments.yourePaid')}
          variant="inline"
        />
      </View>
      <Button
        accessibilityLabel={t('common.done')}
        fullWidth
        testID="create-payment-paid-done"
        title={t('common.done')}
        variant="primary"
        onPress={onDone}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: SCREEN_GUTTER,
  },
  moment: {
    flex: 1,
  },
});
