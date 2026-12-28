import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText, EchoBarsLoader, SubmitOutcomeError } from '../../../../components/ui';
import { SCREEN_GUTTER } from '../../../../constants/layout';
import { useCyclingStatusMessage } from '../../../../hooks/useCyclingStatusMessage';
import { useTheme } from '../../../../theme';

function submitStatusMessages(t) {
  return [t('quotes.sendingQuote'), t('quotes.notifyingCustomer'), t('quotes.finishingUp')];
}

/**
 * Full-screen quote submission progress and recoverable error state.
 * Matches create-appointment: echo bars + cycling status.
 *
 * @param {{
 *   active?: boolean;
 *   error?: string | null;
 *   onBackToReview: () => void;
 * }} props
 */
export function CreateQuoteSubmittingState({ active = false, error, onBackToReview }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const statusMessages = useMemo(() => submitStatusMessages(t), [t]);
  const statusMessage = useCyclingStatusMessage(active && !error, statusMessages);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          alignItems: 'center',
          alignSelf: 'stretch',
          flex: 1,
          flexGrow: 1,
          justifyContent: 'center',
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
    [colors],
  );

  if (error) {
    return (
      <View style={styles.root}>
        <View style={styles.errorSlot}>
          <SubmitOutcomeError
            iconAccessibilityLabel={t('quotes.quoteCouldNotBeSent')}
            message={error}
            primaryActionTitle={t('quotes.backToReview')}
            title={t('quotes.couldntSendQuote')}
            onPrimaryAction={onBackToReview}
          />
        </View>
      </View>
    );
  }

  return (
    <View accessibilityLiveRegion="polite" style={styles.root}>
      <View style={styles.loaderWrap}>
        <EchoBarsLoader accessibilityLabel={t('quotes.sendingQuote')} size="large" />
      </View>
      <AppText style={styles.status}>{statusMessage}</AppText>
    </View>
  );
}
