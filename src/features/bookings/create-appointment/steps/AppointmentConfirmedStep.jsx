import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SuccessMoment } from '../../../../components/ui';

/**
 * @param {object} props
 * @param {string | number} [props.replayKey]
 */
export function AppointmentConfirmedStep({ replayKey = 'default' }) {
  const { t } = useTranslation();
  return (
    <View style={styles.root} testID="create-appt-confirmed">
      <SuccessMoment
        body={t('bookings.create.itsOnYourCalendar')}
        centered
        iconAccessibilityLabel={t('bookings.create.appointmentConfirmed')}
        replayKey={replayKey}
        title={t('bookings.create.appointmentConfirmed')}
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
