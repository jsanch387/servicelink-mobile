import { useTranslation } from 'react-i18next';
import { SettingsNavRow, SettingsSection } from '../../../../components/ui';

/**
 * Grouped quick actions for a customer profile.
 *
 * @param {object} props
 * @param {() => void} props.onCreateAppointment
 * @param {() => void} props.onSendText
 * @param {() => void} [props.onViewSubscription]
 * @param {boolean} [props.first]
 * @param {boolean} [props.removeLoading]
 */
export function CustomerDetailActionsSection({
  first = false,
  onCreateAppointment,
  onSendText,
  onViewSubscription = null,
  removeLoading = false,
}) {
  const { t } = useTranslation();
  return (
    <SettingsSection first={first} title={t('customers.actions')}>
      <SettingsNavRow
        disabled={removeLoading}
        icon="calendar-outline"
        label={t('customers.createAppointment')}
        onPress={onCreateAppointment}
      />
      <SettingsNavRow
        disabled={removeLoading}
        icon="chatbubble-ellipses-outline"
        label={t('customers.sendAText')}
        showDividerBelow={Boolean(onViewSubscription)}
        onPress={onSendText}
      />
      {onViewSubscription ? (
        <SettingsNavRow
          disabled={removeLoading}
          icon="layers-outline"
          label={t('customers.subscription')}
          showDividerBelow={false}
          onPress={onViewSubscription}
        />
      ) : null}
    </SettingsSection>
  );
}
