import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { DurationSelectField } from './DurationSelectField';
import { formatServiceDurationSelectLabel } from './durationTime';
import { RequiredFieldLabel } from './RequiredFieldLabel';
import { SurfaceTextField } from './SurfaceTextField';

const styles = StyleSheet.create({
  fields: {
    gap: 20,
  },
});

export function normalizeCustomJobPriceInput(rawText, maxLength = 10) {
  const input = String(rawText ?? '').replace(/\$/g, '');
  let output = '';
  let dotSeen = false;
  for (const character of input) {
    if (character >= '0' && character <= '9') {
      output += character;
    } else if (character === '.' && !dotSeen) {
      output += character;
      dotSeen = true;
    }
  }
  return output.slice(0, maxLength);
}

/**
 * @param {object} props
 * @param {boolean} [props.membershipVisit] — locks price + duration for subscription visits
 */
export function CustomJobFields({
  serviceName,
  onServiceNameChange,
  priceUsdText,
  priceErrorText,
  onPriceUsdTextChange,
  durationHhMm,
  onDurationHhMmChange,
  serviceNameMaxLength = 120,
  priceInputMaxLength = 10,
  membershipVisit = false,
}) {
  const { t } = useTranslation();
  const durationDisplay = formatServiceDurationSelectLabel(durationHhMm) || durationHhMm;
  const subscriptionLabel = t('common.subscription');

  return (
    <View style={styles.fields}>
      <SurfaceTextField
        containerStyle={{ marginBottom: 0 }}
        label={<RequiredFieldLabel text={t('common.service')} />}
        maxLength={serviceNameMaxLength}
        onChangeText={onServiceNameChange}
        placeholder={t('common.customJobExample')}
        testID="create-appt-custom-service"
        value={serviceName}
      />
      {membershipVisit ? (
        <SurfaceTextField
          containerStyle={{ marginBottom: 0 }}
          editable={false}
          label={<RequiredFieldLabel text={t('common.price')} />}
          placeholder={subscriptionLabel}
          testID="create-appt-custom-price"
          value={subscriptionLabel}
        />
      ) : (
        <SurfaceTextField
          containerStyle={{ marginBottom: 0 }}
          errorText={priceErrorText}
          keyboardType="decimal-pad"
          label={<RequiredFieldLabel text={t('common.priceUsd')} />}
          maxLength={priceInputMaxLength}
          onChangeText={(value) =>
            onPriceUsdTextChange(normalizeCustomJobPriceInput(value, priceInputMaxLength))
          }
          placeholder="0.00"
          prefixText="$"
          style={{ paddingLeft: 2 }}
          testID="create-appt-custom-price"
          value={priceUsdText}
        />
      )}
      {membershipVisit ? (
        <SurfaceTextField
          containerStyle={{ marginBottom: 0 }}
          editable={false}
          label={<RequiredFieldLabel text={t('common.duration')} />}
          testID="create-appt-custom-duration"
          value={durationDisplay}
        />
      ) : (
        <DurationSelectField
          containerStyle={{ marginBottom: 0, marginTop: 0 }}
          label={<RequiredFieldLabel text={t('common.duration')} />}
          mode="service"
          onValueChange={onDurationHhMmChange}
          value={durationHhMm}
        />
      )}
    </View>
  );
}
