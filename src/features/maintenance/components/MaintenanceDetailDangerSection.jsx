import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { DeleteButton } from '../../../components/ui';

/**
 * @param {object} props
 * @param {() => void} props.onRemove
 * @param {boolean} [props.removeLoading]
 */
export function MaintenanceDetailDangerSection({ onRemove, removeLoading = false }) {
  const { t } = useTranslation();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: {
          marginTop: 0,
        },
      }),
    [],
  );

  return (
    <View style={styles.wrap}>
      <DeleteButton
        disabled={removeLoading}
        loading={removeLoading}
        title={t('maintenance.removeButton')}
        onPress={onRemove}
      />
    </View>
  );
}
