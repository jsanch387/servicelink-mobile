import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, SelectField } from '../../../../components/ui';
import { useTheme } from '../../../../theme';

/**
 * Optional category assignment — used on the new-service screen and similar forms.
 *
 * @param {{
 *   options: { value: string; label: string }[];
 *   value: string;
 *   onValueChange: (id: string) => void;
 *   label?: string | null;
 *   hint?: string | null;
 * }} props
 */
export function ServiceCategoryPickerField({
  options,
  value,
  onValueChange,
  label,
  hint = null,
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const resolvedLabel = label === null ? undefined : (label ?? t('services.category'));

  if (!options?.length) return null;

  return (
    <View style={styles.root}>
      <SelectField
        fieldStyle={styles.pickerField}
        label={resolvedLabel}
        options={options}
        placeholder={t('services.none')}
        presentation="wheel"
        title={t('services.category')}
        value={value || ''}
        onValueChange={onValueChange}
      />
      {hint ? <AppText style={[styles.hint, { color: colors.textMuted }]}>{hint}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    marginBottom: 0,
  },
  pickerField: {
    marginBottom: 0,
    marginTop: 0,
  },
  hint: {
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 18,
    marginTop: 8,
  },
});
