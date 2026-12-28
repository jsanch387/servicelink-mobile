import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  Button,
  EchoBarsLoader,
  SubmitOutcomeError,
  SuccessMoment,
} from '../../../components/ui';
import { useTheme } from '../../../theme';

/**
 * Create-subscription submit states inside the new-subscription sheet.
 *
 * @param {{
 *   phase: 'pending' | 'success' | 'error';
 *   errorMessage?: string | null;
 *   onRetry: () => void;
 *   onDone: () => void;
 * }} props
 */
export function SubscriptionsCreatePlanOutcome({ phase, errorMessage = null, onRetry, onDone }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          alignItems: 'center',
          flexGrow: 1,
          justifyContent: 'center',
          minHeight: 320,
          paddingVertical: 24,
          width: '100%',
        },
        pendingMessage: {
          color: colors.textSecondary,
          fontSize: 16,
          fontWeight: '500',
          letterSpacing: -0.2,
          marginTop: 20,
          textAlign: 'center',
        },
        doneWrap: {
          marginTop: 28,
          width: '100%',
        },
      }),
    [colors],
  );

  if (phase === 'error') {
    return (
      <SubmitOutcomeError
        iconAccessibilityLabel={t('subscriptions.subscriptionCouldNotCreateA11y', {
          defaultValue: 'Subscription could not be created',
        })}
        message={errorMessage}
        primaryActionTitle={t('common.tryAgain')}
        title={t('subscriptions.couldNotCreateTitle', {
          defaultValue: "Couldn't create subscription",
        })}
        variant="inline"
        onPrimaryAction={onRetry}
      />
    );
  }

  if (phase === 'success') {
    return (
      <SuccessMoment
        centered
        iconAccessibilityLabel={t('subscriptions.subscriptionCreatedA11y', {
          defaultValue: 'Subscription created',
        })}
        title={t('subscriptions.subscriptionReady', {
          defaultValue: 'Your subscription is ready',
        })}
        variant="inline"
        body={t('subscriptions.customersCanChoose', {
          defaultValue: 'Customers can choose it when they book.',
        })}
      >
        <View style={styles.doneWrap}>
          <Button fullWidth title={t('common.done')} variant="surfaceLight" onPress={onDone} />
        </View>
      </SuccessMoment>
    );
  }

  return (
    <View
      accessibilityLabel={t('subscriptions.creatingSubscription', {
        defaultValue: 'Creating subscription',
      })}
      accessibilityLiveRegion="polite"
      style={styles.root}
    >
      <EchoBarsLoader
        accessibilityLabel={t('subscriptions.creatingSubscription', {
          defaultValue: 'Creating subscription',
        })}
        size="large"
      />
      <AppText style={styles.pendingMessage}>
        {t('subscriptions.creatingSubscription', { defaultValue: 'Creating subscription' })}
      </AppText>
    </View>
  );
}
