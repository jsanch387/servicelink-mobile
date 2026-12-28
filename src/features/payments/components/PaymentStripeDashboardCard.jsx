import Ionicons from '@expo/vector-icons/Ionicons';
import { openBrowserAsync, WebBrowserPresentationStyle } from 'expo-web-browser';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { AppText, Button, SurfaceCard } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { safeUserFacingMessage } from '../../../utils/safeUserFacingMessage';
import { useAuth } from '../../auth';
import { fetchStripeExpressDashboardUrl } from '../api/stripeExpressDashboard';
import {
  STRIPE_CARD_RATE_LABEL,
  STRIPE_GENERIC_DASHBOARD_URL,
  STRIPE_TAP_TO_PAY_RATE_LABEL,
} from '../constants/stripeUrls';
import { paymentLayoutStyles, paymentTextStyles } from '../constants/paymentTypography';

/**
 * @param {{ stripeAccountId?: string | null }} props
 */
export function PaymentStripeDashboardCard({ stripeAccountId = null }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { session } = useAuth();
  const [opening, setOpening] = useState(false);
  const [feesOpen, setFeesOpen] = useState(false);
  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          gap: 14,
        },
        fees: {
          borderTopColor: colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          paddingTop: 4,
        },
        feesToggle: {
          alignItems: 'center',
          flexDirection: 'row',
          minHeight: 44,
          width: '100%',
        },
        feesTogglePressed: {
          opacity: 0.6,
        },
        feesTitle: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '600',
          letterSpacing: -0.1,
        },
        chevronCol: {
          alignItems: 'center',
          justifyContent: 'center',
          width: 22,
        },
        feeList: {
          gap: 8,
          paddingBottom: 4,
        },
        feeRow: {
          alignItems: 'center',
          flexDirection: 'row',
          width: '100%',
        },
        feeLabelCol: {
          flex: 1,
          minWidth: 0,
        },
        feeLabel: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '400',
        },
        feeRateCol: {
          justifyContent: 'center',
        },
        feeRate: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '500',
        },
      }),
    [colors],
  );

  const hasExpressAccount =
    typeof stripeAccountId === 'string' && stripeAccountId.trim().startsWith('acct_');

  const openDashboard = useCallback(async () => {
    setOpening(true);
    try {
      if (hasExpressAccount) {
        const token = session?.access_token ?? null;
        const result = await fetchStripeExpressDashboardUrl(token);
        if ('url' in result) {
          try {
            await openBrowserAsync(result.url, {
              dismissButtonStyle: 'close',
              presentationStyle: WebBrowserPresentationStyle.PAGE_SHEET,
            });
          } catch (e) {
            Alert.alert(
              t('payments.couldNotOpenBrowser'),
              safeUserFacingMessage(e, { fallback: t('payments.unknownError') }),
            );
          }
          return;
        }
        const baseMsg = result.error?.message ?? t('payments.somethingWentWrongShort');
        const safeApi = safeUserFacingMessage(baseMsg, {
          fallback: t('payments.somethingWentWrongShort'),
        });
        const statusHint =
          result.httpStatus === 404
            ? `\n\n${t('payments.noStripeAccountLinked')}`
            : result.httpStatus === 401
              ? `\n\n${t('payments.signInAgainOpenStripe')}`
              : '';
        Alert.alert(t('payments.couldNotOpenStripe'), `${safeApi}${statusHint}`, [
          {
            text: t('payments.openStripeCom'),
            onPress: () => {
              void openBrowserAsync(STRIPE_GENERIC_DASHBOARD_URL);
            },
          },
          { text: t('common.ok'), style: 'cancel' },
        ]);
        return;
      }

      try {
        await openBrowserAsync(STRIPE_GENERIC_DASHBOARD_URL, {
          dismissButtonStyle: 'close',
          presentationStyle: WebBrowserPresentationStyle.PAGE_SHEET,
        });
      } catch (e) {
        Alert.alert(
          t('payments.couldNotOpenBrowser'),
          safeUserFacingMessage(e, { fallback: t('payments.unknownError') }),
        );
      }
    } finally {
      setOpening(false);
    }
  }, [hasExpressAccount, session?.access_token, t]);

  return (
    <SurfaceCard style={styles.card}>
      <View style={paymentLayoutStyles.headerTextGroup}>
        <AppText style={[paymentTextStyles.sectionTitle, { color: colors.text }]}>
          {t('payments.stripe')}
        </AppText>
        <AppText style={[paymentTextStyles.sectionBody, { color: colors.textMuted }]}>
          {t('payments.stripeDashboardHint')}
        </AppText>
      </View>
      <Button
        disabled={opening}
        fullWidth
        iconName="open-outline"
        iconPosition="right"
        loading={opening}
        title={t('payments.openStripeDashboard')}
        variant="secondary"
        onPress={() => {
          void openDashboard();
        }}
      />
      <View style={styles.fees}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: feesOpen }}
          onPress={() => setFeesOpen((open) => !open)}
        >
          {({ pressed }) => (
            <View style={[styles.feesToggle, pressed && styles.feesTogglePressed]}>
              <View style={styles.feeLabelCol}>
                <AppText style={styles.feesTitle}>{t('payments.stripeCharges')}</AppText>
              </View>
              <View style={styles.chevronCol}>
                <Ionicons
                  color={colors.textMuted}
                  name={feesOpen ? 'chevron-up' : 'chevron-down'}
                  size={16}
                />
              </View>
            </View>
          )}
        </Pressable>
        {feesOpen ? (
          <View style={styles.feeList}>
            <View style={styles.feeRow}>
              <View style={styles.feeLabelCol}>
                <AppText style={styles.feeLabel}>{t('payments.cards')}</AppText>
              </View>
              <View style={styles.feeRateCol}>
                <AppText style={styles.feeRate}>{STRIPE_CARD_RATE_LABEL}</AppText>
              </View>
            </View>
            <View style={styles.feeRow}>
              <View style={styles.feeLabelCol}>
                <AppText style={styles.feeLabel}>{t('payments.tapToPay')}</AppText>
              </View>
              <View style={styles.feeRateCol}>
                <AppText style={styles.feeRate}>{STRIPE_TAP_TO_PAY_RATE_LABEL}</AppText>
              </View>
            </View>
          </View>
        ) : null}
      </View>
    </SurfaceCard>
  );
}
