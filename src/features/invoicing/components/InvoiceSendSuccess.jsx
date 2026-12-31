import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { SuccessMoment } from '../../../components/ui';

/**
 * Same confirmation moment as create-appointment after send succeeds.
 *
 * @param {object} props
 * @param {string} props.body
 */
export function InvoiceSendSuccess({ body }) {
  const { t } = useTranslation();
  return (
    <View style={styles.root}>
      <SuccessMoment
        body={body}
        centered
        iconAccessibilityLabel={t('invoices.invoiceSent')}
        title={t('invoices.invoiceSent')}
        variant="inline"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
    flex: 1,
    width: '100%',
  },
});
