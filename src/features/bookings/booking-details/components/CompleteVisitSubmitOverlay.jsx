import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText, EchoBarsLoader, SuccessMoment } from '../../../../components/ui';
import { SUBMIT_OUTCOME_ERROR } from '../../../../components/ui/submitOutcomeTokens';
import { useCyclingStatusMessage } from '../../../../hooks/useCyclingStatusMessage';
import { useTheme } from '../../../../theme';
import { COMPLETE_VISIT_SHOW_CUSTOMER_NOTIFICATION_COPY } from '../constants/markCompleteFeatureFlags';

/**
 * @param {(key: string) => string} t
 * @param {boolean | undefined} includesReviewLink
 * @returns {string[]}
 */
function getPendingMessages(t, includesReviewLink) {
  if (!COMPLETE_VISIT_SHOW_CUSTOMER_NOTIFICATION_COPY) {
    return [
      t('bookings.complete.completingAppointment'),
      t('bookings.complete.savingVisit'),
      t('bookings.complete.updatingBooking'),
      t('bookings.complete.refreshingSchedule'),
      t('bookings.complete.finishingUp'),
    ];
  }
  if (includesReviewLink === false) {
    return [
      t('bookings.complete.completingAppointment'),
      t('bookings.complete.savingVisit'),
      t('bookings.complete.sendingReceipt'),
      t('bookings.complete.updatingBooking'),
      t('bookings.complete.refreshingSchedule'),
      t('bookings.complete.finishingUp'),
    ];
  }
  return [
    t('bookings.complete.completingAppointment'),
    t('bookings.complete.savingVisit'),
    t('bookings.complete.sendingReceipt'),
    t('bookings.complete.sendingReviewLink'),
    t('bookings.complete.updatingBooking'),
    t('bookings.complete.refreshingSchedule'),
    t('bookings.complete.finishingUp'),
  ];
}

/**
 * Full-screen pending / success / error overlay for the complete-visit flow.
 *
 * @param {{
 *   phase: 'pending' | 'success' | 'error';
 *   pendingTitle?: string;
 *   successTitle: string;
 *   successDetail: string;
 *   errorTitle?: string;
 *   errorDetail?: string;
 *   includesReviewLink?: boolean;
 *   bottomInset?: number;
 * }} props
 */
export function CompleteVisitSubmitOverlay({
  phase,
  pendingTitle,
  successTitle,
  successDetail,
  errorTitle,
  errorDetail = '',
  includesReviewLink,
  bottomInset = 0,
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const pendingMessages = getPendingMessages(t, includesReviewLink);
  const pendingMessage = useCyclingStatusMessage(phase === 'pending', pendingMessages);
  const resolvedPendingTitle = pendingTitle ?? t('bookings.complete.completing');
  const resolvedErrorTitle = errorTitle ?? t('bookings.complete.couldNotComplete');

  const overlayInsetStyle = { paddingBottom: bottomInset };

  if (phase === 'error') {
    return (
      <View
        accessibilityLiveRegion="polite"
        style={[
          StyleSheet.absoluteFill,
          styles.root,
          overlayInsetStyle,
          { backgroundColor: colors.shell },
        ]}
      >
        <View style={styles.centeredWrap}>
          <View
            accessibilityLabel={t('bookings.complete.couldNotCompleteVisit')}
            accessibilityRole="image"
            style={[styles.errorIconRing, { backgroundColor: SUBMIT_OUTCOME_ERROR.ring }]}
          >
            <Ionicons color={SUBMIT_OUTCOME_ERROR.color} name="alert-circle" size={72} />
          </View>
          <AppText style={[styles.errorTitle, { color: colors.text }]}>
            {resolvedErrorTitle}
          </AppText>
          {errorDetail ? (
            <AppText style={[styles.errorDetail, { color: colors.textMuted }]}>
              {errorDetail}
            </AppText>
          ) : null}
        </View>
      </View>
    );
  }

  if (phase === 'pending') {
    return (
      <View
        accessibilityLiveRegion="polite"
        style={[
          StyleSheet.absoluteFill,
          styles.root,
          overlayInsetStyle,
          { backgroundColor: colors.shell },
        ]}
      >
        <View style={styles.centeredWrap}>
          <EchoBarsLoader
            accessibilityLabel={t('bookings.complete.completingAppointment')}
            size="large"
          />
          <AppText style={[styles.pendingTitle, { color: colors.textSecondary }]}>
            {pendingMessage || resolvedPendingTitle}
          </AppText>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        styles.root,
        overlayInsetStyle,
        { backgroundColor: colors.shell },
      ]}
    >
      <SuccessMoment
        body={successDetail}
        centered
        iconAccessibilityLabel={t('bookings.complete.visitCompleted')}
        playHaptic={false}
        title={successTitle}
        variant="inline"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: 'transparent',
    zIndex: 10,
  },
  centeredWrap: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  pendingTitle: {
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: -0.2,
    marginTop: 20,
    textAlign: 'center',
  },
  errorIconRing: {
    alignItems: 'center',
    borderRadius: 999,
    height: 104,
    justifyContent: 'center',
    marginBottom: 8,
    width: 104,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.35,
    textAlign: 'center',
  },
  errorDetail: {
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 20,
    marginTop: 8,
    maxWidth: 280,
    textAlign: 'center',
  },
});
