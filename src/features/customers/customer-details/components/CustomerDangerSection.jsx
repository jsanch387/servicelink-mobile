import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { DeleteButton } from '../../../../components/ui';

export function CustomerDangerSection({ onRemoveCustomer, removeLoading = false }) {
  const { t } = useTranslation();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: {
          marginTop: 22,
        },
      }),
    [],
  );

  return (
    <View style={styles.wrap}>
      <DeleteButton
        disabled={removeLoading}
        loading={removeLoading}
        title={t('customers.removeCustomer')}
        onPress={onRemoveCustomer}
      />
    </View>
  );
}
