import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SuccessMoment } from '../../../../components/ui';

/**
 * @param {object} props
 * @param {string | number} [props.replayKey]
 * @param {boolean} [props.depositRequested]
 */
export function AppointmentConfirmedStep({ replayKey = 'default', depositRequested = false }) {
  const { t } = useTranslation();
  const title = depositRequested
    ? t('bookings.create.appointmentPending')
    : t('bookings.create.appointmentConfirmed');
  const body = depositRequested
    ? t('bookings.create.depositHasBeenRequested')
    : t('bookings.create.itsOnYourCalendar');
  return (
    <View style={styles.root} testID="create-appt-confirmed">
      <SuccessMoment
        body={body}
        centered
        iconAccessibilityLabel={title}
        replayKey={replayKey}
        title={title}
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
