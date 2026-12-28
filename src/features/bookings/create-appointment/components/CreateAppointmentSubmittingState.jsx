import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText, EchoBarsLoader, SubmitOutcomeError } from '../../../../components/ui';
import { SCREEN_GUTTER } from '../../../../constants/layout';
import { useTheme } from '../../../../theme';
import { useCyclingSubmitStatusMessage } from '../hooks/useCyclingSubmitStatusMessage';
import { buildSubmitStatusMessages } from '../utils/submitStatusMessages';

/**
 * Centered submit progress or shared outcome error on the review step.
 *
 * @param {object} props
 * @param {boolean} props.active
 * @param {string | null | undefined} props.error
 * @param {boolean} [props.shouldNotifyCustomer]
 * @param {boolean} [props.immersive] Full-screen submit (nav header hidden)
 * @param {() => void} [props.onRetryFromError]
 */
export function CreateAppointmentSubmittingState({
  active,
  error,
  shouldNotifyCustomer = false,
  immersive = false,
  onRetryFromError,
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const messages = useMemo(
    () => buildSubmitStatusMessages({ shouldNotifyCustomer }),
    [shouldNotifyCustomer],
  );
  const statusMessage = useCyclingSubmitStatusMessage(active, messages);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          alignItems: 'center',
          alignSelf: 'stretch',
          flex: 1,
          flexGrow: 1,
          justifyContent: 'center',
          minHeight: immersive ? undefined : 280,
          paddingVertical: immersive ? 0 : 24,
          width: '100%',
        },
        loaderWrap: {
          marginBottom: 20,
        },
        status: {
          color: colors.textSecondary,
          fontSize: 16,
          fontWeight: '500',
          letterSpacing: -0.2,
          textAlign: 'center',
        },
        errorSlot: {
          alignSelf: 'stretch',
          paddingHorizontal: SCREEN_GUTTER,
          width: '100%',
        },
      }),
    [colors, immersive],
  );

  if (error) {
    return (
      <View style={styles.root}>
        <View style={styles.errorSlot}>
          <SubmitOutcomeError
            iconAccessibilityLabel={t('bookings.create.appointmentCouldNotBeCreated')}
            message={error}
            primaryActionTitle={t('bookings.create.backToReview')}
            title={t('bookings.create.couldNotCreate')}
            onPrimaryAction={onRetryFromError ?? (() => {})}
          />
        </View>
      </View>
    );
  }

  return (
    <View accessibilityLiveRegion="polite" style={styles.root}>
      <View style={styles.loaderWrap}>
        <EchoBarsLoader accessibilityLabel={t('bookings.create.creating')} size="large" />
      </View>
      <AppText style={styles.status}>{statusMessage}</AppText>
    </View>
  );
}
