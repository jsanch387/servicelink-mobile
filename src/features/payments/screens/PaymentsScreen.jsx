import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import { useRoute } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Button, InlineCardError, SurfaceCard } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { useAuth } from '../../auth';
import { useLeaveWhenDenied, useShopAccess } from '../../shop';
import { useSubscription } from '../../subscription';
import { PaymentAcceptServicelinkCard } from '../components/PaymentAcceptServicelinkCard';
import { PaymentsRevenueSection } from '../components/PaymentsRevenueSection';
import { PaymentsScreenSkeleton } from '../components/PaymentsScreenSkeleton';
import { PaymentsScreenTabs } from '../components/PaymentsScreenTabs';
import { PaymentsTransactionsSection } from '../components/PaymentsTransactionsSection';
import { PaymentsNonProUpsell } from '../components/PaymentsNonProUpsell';
import { PaymentsStripeConnectSetupCard } from '../components/PaymentsStripeConnectSetupCard';
import { StripeConnectLaunchOverlay } from '../components/StripeConnectLaunchOverlay';
import { PaymentDepositsSection } from '../components/PaymentDepositsSection';
import { PaymentTaxesSection } from '../components/PaymentTaxesSection';
import { PaymentHowCustomersPayCard } from '../components/PaymentHowCustomersPayCard';
import { PaymentsTapToPaySection } from '../components/PaymentsTapToPaySection';
import { PaymentStripeDashboardCard } from '../components/PaymentStripeDashboardCard';
import { DEPOSIT_AMOUNT_MODE } from '../constants/depositAmount';
import { PAYMENTS_SCREEN_TAB } from '../constants/paymentsScreenTabs';
import {
  CUSTOMER_PAYMENT_METHOD,
  getCustomerPaymentMethodOptions,
} from '../constants/customerPaymentMethods';
import { enableServicelinkPaymentsViaSupabase } from '../api/enableServicelinkPaymentsViaSupabase';
import { postStripeConnectOnboard } from '../api/postStripeConnectOnboard';
import { postStripeConnectSync } from '../api/postStripeConnectSync';
import { STRIPE_CONNECT_ONBOARDING_AUTH_RETURN_URL } from '../constants/stripeConnectReturnUrl';
import { usePaymentDashboardRead } from '../hooks/usePaymentDashboardRead';
import { useSavePaymentSettings } from '../hooks/useSavePaymentSettings';
import {
  safeUserFacingMessage,
  showUserFacingErrorAlert,
} from '../../../utils/safeUserFacingMessage';
import { getPaymentSaveUserMessage } from '../utils/paymentSaveUserMessage';
import {
  getStripeConnectSetupCopy,
  resolveStripeConnectSetupPresentation,
} from '../utils/stripeConnectSetupCopy';
import { isPositiveDepositAmount } from '../utils/depositAmountModel';
import { isSaveableTaxRate } from '../utils/taxRateModel';
import { canSeeTaxSettings } from '../utils/resolveTaxSettingsAccess';

export function PaymentsScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { user, session } = useAuth();
  const { canManagePayments } = useShopAccess();
  useLeaveWhenDenied(canManagePayments);
  const {
    hasProAccess,
    isOwnerProfileLoaded,
    isLoading: subscriptionLoading,
    loadError: subscriptionLoadError,
    refetchSubscription,
  } = useSubscription();
  const payment = usePaymentDashboardRead();
  const businessId = payment.business?.id ?? null;
  const showTaxSettings = canSeeTaxSettings(user?.email);
  const { savePaymentSettings, isSaving, saveError } = useSavePaymentSettings({ businessId });
  const route = useRoute();
  const requestedTab = route.params?.initialTab;

  const stickyBarHeight = 56;
  const settingsScrollBottomPad = Math.max(insets.bottom, 16) + stickyBarHeight + 20;
  const revenueScrollBottomPad = Math.max(insets.bottom, 24) + 16;

  const [acceptServicelinkPayments, setAcceptServicelinkPayments] = useState(true);
  const [savedAcceptServicelinkPayments, setSavedAcceptServicelinkPayments] = useState(true);

  const [selectedMethodId, setSelectedMethodId] = useState(
    CUSTOMER_PAYMENT_METHOD.CUSTOMER_CHOOSES,
  );
  const [savedMethodId, setSavedMethodId] = useState(CUSTOMER_PAYMENT_METHOD.CUSTOMER_CHOOSES);

  const [requireDeposits, setRequireDeposits] = useState(true);
  const [depositAmount, setDepositAmount] = useState('50');
  const [depositMode, setDepositMode] = useState(DEPOSIT_AMOUNT_MODE.FIXED);
  const [savedDeposits, setSavedDeposits] = useState(() => ({
    requireDeposits: true,
    depositAmount: '50',
    depositMode: DEPOSIT_AMOUNT_MODE.FIXED,
  }));

  const [collectTax, setCollectTax] = useState(false);
  const [taxRate, setTaxRate] = useState('');
  const [savedTax, setSavedTax] = useState(() => ({
    collectTax: false,
    taxRate: '',
  }));

  const appliedHydrationBusinessId = useRef(null);

  const [connectSubmitting, setConnectSubmitting] = useState(false);
  const [enableSubmitting, setEnableSubmitting] = useState(false);
  const [tapToPayEnablePromptSignal, setTapToPayEnablePromptSignal] = useState(0);
  const [screenTab, setScreenTab] = useState(() => {
    if (
      requestedTab === PAYMENTS_SCREEN_TAB.SETTINGS ||
      requestedTab === PAYMENTS_SCREEN_TAB.TRANSACTIONS
    ) {
      return requestedTab;
    }
    return PAYMENTS_SCREEN_TAB.REVENUE;
  });

  useEffect(() => {
    if (
      requestedTab === PAYMENTS_SCREEN_TAB.SETTINGS ||
      requestedTab === PAYMENTS_SCREEN_TAB.TRANSACTIONS ||
      requestedTab === PAYMENTS_SCREEN_TAB.REVENUE
    ) {
      setScreenTab(requestedTab);
    }
  }, [requestedTab]);

  const onStripeConnectPress = useCallback(async () => {
    const token = session?.access_token ?? null;
    if (!token) {
      Alert.alert(t('payments.signInRequired'), t('onboarding.pleaseSignInAgain'));
      return;
    }
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setConnectSubmitting(true);
    try {
      const created = await postStripeConnectOnboard(token);
      if ('error' in created) {
        Alert.alert(
          t('payments.couldNotOpenStripe'),
          safeUserFacingMessage(created.error, { fallback: t('payments.couldNotOpenStripeBody') }),
        );
        return;
      }
      const authResult = await WebBrowser.openAuthSessionAsync(
        created.url,
        STRIPE_CONNECT_ONBOARDING_AUTH_RETURN_URL,
      );
      /** Only sync after a completed redirect. Cancel/dismiss (e.g. iOS “use stripe.com” sheet) should leave UI unchanged. */
      if (authResult?.type === 'success') {
        await postStripeConnectSync(token).catch(() => {});
        await payment.refetchPayments();
        await refetchSubscription();
        setTapToPayEnablePromptSignal((n) => n + 1);
      }
    } catch (e) {
      Alert.alert(
        t('payments.stripe'),
        safeUserFacingMessage(e, { fallback: t('payments.couldNotOpenStripeBody') }),
      );
    } finally {
      setConnectSubmitting(false);
    }
  }, [payment, refetchSubscription, session?.access_token, t]);

  const onServicelinkEnablePress = useCallback(async () => {
    const bid = payment.business?.id ?? null;
    const paymentAccountId = payment.paymentAccount?.id ?? null;
    if (!bid || !paymentAccountId) {
      Alert.alert(t('payments.turnOnPayments'), t('payments.businessNotReady'));
      return;
    }
    setEnableSubmitting(true);
    try {
      const out = await enableServicelinkPaymentsViaSupabase({
        businessId: bid,
        paymentAccountId,
      });
      if ('error' in out) {
        const msg = safeUserFacingMessage(out.error, {
          fallback: t('payments.couldNotTurnOn'),
        });
        Alert.alert(t('payments.turnOnPayments'), msg);
        return;
      }
      await payment.refetchPayments();
      await refetchSubscription();
    } catch (e) {
      Alert.alert(
        t('payments.turnOnPayments'),
        safeUserFacingMessage(e, { fallback: t('payments.couldNotOpenStripeBody') }),
      );
    } finally {
      setEnableSubmitting(false);
    }
  }, [payment, refetchSubscription, t]);

  useEffect(() => {
    const bid = payment.business?.id;
    if (!bid) {
      appliedHydrationBusinessId.current = null;
      return;
    }
    if (!payment.paymentsQuerySuccess) return;
    if (appliedHydrationBusinessId.current === bid) return;
    appliedHydrationBusinessId.current = bid;
    const h = payment.formHydration;
    setAcceptServicelinkPayments(h.paymentsEnabled);
    setSavedAcceptServicelinkPayments(h.paymentsEnabled);
    setSelectedMethodId(h.selectedMethodId);
    setSavedMethodId(h.selectedMethodId);
    const depositAmountOk = isPositiveDepositAmount(h.depositMode, h.depositAmount);
    const appliedRequireDeposits = Boolean(h.requireDeposits && depositAmountOk);
    setRequireDeposits(appliedRequireDeposits);
    setDepositAmount(h.depositAmount);
    setDepositMode(h.depositMode);
    setSavedDeposits({
      requireDeposits: appliedRequireDeposits,
      depositAmount: h.depositAmount.trim(),
      depositMode: h.depositMode,
    });
    const nextTaxRate = String(h.taxRate ?? '').trim();
    const nextCollectTax = Boolean(h.collectTax);
    setCollectTax(nextCollectTax);
    setTaxRate(nextTaxRate);
    setSavedTax({
      collectTax: nextCollectTax,
      taxRate: nextTaxRate,
    });
  }, [payment.business?.id, payment.formHydration, payment.paymentsQuerySuccess]);

  useEffect(() => {
    if (requireDeposits && depositAmount.trim() === '') {
      setRequireDeposits(false);
    }
  }, [depositAmount, requireDeposits]);

  const handleCollectTaxChange = useCallback(
    (next) => {
      if (!next) {
        setTaxRate(savedTax.taxRate);
      }
      setCollectTax(next);
    },
    [savedTax.taxRate],
  );

  const handleRequireDepositsChange = useCallback(
    (next) => {
      if (next && !isPositiveDepositAmount(depositMode, depositAmount)) {
        Alert.alert(t('payments.deposits'), t('payments.depositGreaterThanZero'));
        return;
      }
      setRequireDeposits(next);
    },
    [depositAmount, depositMode, t],
  );

  const methodDirty = selectedMethodId !== savedMethodId;
  const acceptDirty = acceptServicelinkPayments !== savedAcceptServicelinkPayments;
  const depositsDirty = useMemo(() => {
    return (
      requireDeposits !== savedDeposits.requireDeposits ||
      depositAmount.trim() !== savedDeposits.depositAmount.trim() ||
      depositMode !== savedDeposits.depositMode
    );
  }, [depositAmount, depositMode, requireDeposits, savedDeposits]);

  const taxDirty = useMemo(() => {
    if (collectTax !== savedTax.collectTax) return true;
    if (!collectTax) return false;
    return taxRate.trim() !== savedTax.taxRate.trim();
  }, [collectTax, savedTax, taxRate]);

  const hasChanges = methodDirty || acceptDirty || depositsDirty || taxDirty;
  const canPersist = Boolean(payment.hasPaymentSettingsRow);
  const depositsSaveValid = !requireDeposits || isPositiveDepositAmount(depositMode, depositAmount);
  const taxSaveValid = !collectTax || isSaveableTaxRate(taxRate);
  const saveDisabled =
    !hasChanges || !canPersist || isSaving || !depositsSaveValid || !taxSaveValid;

  const handleSaveAll = useCallback(async () => {
    if (!businessId || !canPersist) return;
    if (requireDeposits && !isPositiveDepositAmount(depositMode, depositAmount)) {
      Alert.alert(t('payments.deposits'), t('payments.depositGreaterToSave'));
      return;
    }
    if (collectTax && !isSaveableTaxRate(taxRate)) {
      Alert.alert(t('payments.taxes'), t('payments.taxRateRange'));
      return;
    }
    const persistedTaxRate = collectTax ? taxRate.trim() : savedTax.taxRate;
    try {
      await savePaymentSettings({
        currency: payment.paymentSettings?.currency,
        paymentsEnabled: acceptServicelinkPayments,
        selectedMethodId,
        requireDeposits,
        depositAmount,
        depositMode,
        collectTax,
        taxRate: persistedTaxRate,
      });
      setSavedMethodId(selectedMethodId);
      setSavedAcceptServicelinkPayments(acceptServicelinkPayments);
      setSavedDeposits({
        requireDeposits,
        depositAmount: depositAmount.trim(),
        depositMode,
      });
      setTaxRate(persistedTaxRate);
      setSavedTax({
        collectTax,
        taxRate: persistedTaxRate,
      });
    } catch (e) {
      showUserFacingErrorAlert(t('payments.couldNotSave'), getPaymentSaveUserMessage(e));
    }
  }, [
    acceptServicelinkPayments,
    businessId,
    canPersist,
    collectTax,
    depositAmount,
    depositMode,
    payment.paymentSettings?.currency,
    requireDeposits,
    savePaymentSettings,
    savedTax.taxRate,
    selectedMethodId,
    t,
    taxRate,
  ]);

  const settingsLocked = payment.gateServicelinkCheckout;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          backgroundColor: colors.shell,
          flex: 1,
        },
        scroll: {
          flex: 1,
        },
        content: {
          gap: 16,
          paddingHorizontal: 16,
          paddingTop: 12,
        },
        contentSettings: {
          paddingBottom: settingsScrollBottomPad,
        },
        contentRevenue: {
          paddingBottom: revenueScrollBottomPad,
        },
        contentTransactions: {
          flexGrow: 1,
          paddingBottom: revenueScrollBottomPad,
        },
        saveBar: {
          bottom: Math.max(insets.bottom - 12, 0),
          left: 16,
          position: 'absolute',
          right: 16,
        },
        gateCard: {
          gap: 8,
        },
        connectedRow: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 10,
          paddingHorizontal: 2,
          paddingVertical: 2,
        },
        connectedTitleCol: {
          flex: 1,
          minWidth: 0,
        },
        connectedTitle: {
          color: colors.text,
          fontSize: 13,
          fontWeight: '700',
          lineHeight: 18,
        },
        gateTitle: {
          color: colors.text,
          fontSize: 15,
          fontWeight: '700',
        },
        gateBody: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '500',
          lineHeight: 18,
        },
        /** Gate (optional) + card column — `gap` doesn’t cross fragment boundaries on the scroll content. */
        loadedStack: {
          alignSelf: 'stretch',
          gap: 16,
        },
        /** Space between payment cards (same 16 as scroll `content` gap). */
        cardsColumn: {
          alignSelf: 'stretch',
          gap: 16,
        },
        /** Checkout + deposits muted when gate is on or ServiceLink checkout is off. */
        checkoutDepositsStack: {
          alignSelf: 'stretch',
          gap: 16,
        },
        checkoutDepositsMuted: {
          opacity: 0.4,
        },
      }),
    [
      colors.shell,
      colors.text,
      colors.textMuted,
      insets.bottom,
      revenueScrollBottomPad,
      settingsScrollBottomPad,
    ],
  );

  const showSettingsTab = screenTab === PAYMENTS_SCREEN_TAB.SETTINGS;
  const showRevenueTab = screenTab === PAYMENTS_SCREEN_TAB.REVENUE;
  const showTransactionsTab = screenTab === PAYMENTS_SCREEN_TAB.TRANSACTIONS;

  if (payment.isPendingBusiness) {
    return <PaymentsScreenSkeleton accessibilityLabel={t('common.loading')} />;
  }

  if (payment.businessError) {
    return (
      <View style={[styles.root, { paddingHorizontal: 16, paddingTop: 16 }]}>
        <InlineCardError message={payment.businessError} />
      </View>
    );
  }

  if (!payment.business?.id) {
    return (
      <View style={[styles.root, { paddingHorizontal: 16, paddingTop: 16 }]}>
        <SurfaceCard>
          <AppText style={{ color: colors.text, fontSize: 15, fontWeight: '600' }}>
            Add a business profile to manage payments.
          </AppText>
        </SurfaceCard>
      </View>
    );
  }

  const verifyingSubscription = Boolean(user?.id) && subscriptionLoading && !isOwnerProfileLoaded;
  if (verifyingSubscription) {
    return <PaymentsScreenSkeleton accessibilityLabel={t('payments.loadingSubscription')} />;
  }

  const subscriptionVerifyFailed =
    Boolean(user?.id) && Boolean(subscriptionLoadError) && !isOwnerProfileLoaded;
  if (subscriptionVerifyFailed) {
    return (
      <View style={[styles.root, { gap: 16, paddingHorizontal: 16, paddingTop: 16 }]}>
        <SurfaceCard>
          <InlineCardError
            message={subscriptionLoadError ?? t('payments.couldNotVerifySubscription')}
          />
        </SurfaceCard>
        <Button
          title={t('common.tryAgain')}
          variant="secondary"
          onPress={() => {
            void refetchSubscription();
          }}
        />
      </View>
    );
  }

  const settingsNeedsPro = !hasProAccess;
  const settingsLoading = hasProAccess && payment.isPendingPayments;
  const settingsLoadFailed = hasProAccess && Boolean(payment.paymentLoadError);
  const settingsNeedsConnect =
    hasProAccess &&
    !payment.isPendingPayments &&
    !payment.paymentLoadError &&
    !payment.stripeConnectReady;
  const settingsReady =
    hasProAccess &&
    !payment.isPendingPayments &&
    !payment.paymentLoadError &&
    payment.stripeConnectReady;

  const connectCopy = settingsNeedsConnect
    ? getStripeConnectSetupCopy(payment.paymentAccount)
    : null;
  const connectPres = connectCopy
    ? resolveStripeConnectSetupPresentation(payment.paymentAccount, connectCopy)
    : null;

  const scrollBottomStyle = showSettingsTab
    ? settingsReady
      ? styles.contentSettings
      : { paddingBottom: Math.max(insets.bottom, 24) + 32 }
    : showTransactionsTab
      ? styles.contentTransactions
      : styles.contentRevenue;

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.content, scrollBottomStyle]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        <PaymentsScreenTabs value={screenTab} onChange={setScreenTab} />

        {showRevenueTab ? <PaymentsRevenueSection businessId={businessId} /> : null}

        {showTransactionsTab && !hasProAccess ? <PaymentsNonProUpsell /> : null}

        {showTransactionsTab && hasProAccess ? <PaymentsTransactionsSection /> : null}

        {showSettingsTab && settingsNeedsPro ? <PaymentsNonProUpsell /> : null}

        {showSettingsTab && settingsLoading ? (
          <View style={{ alignItems: 'center', paddingVertical: 40 }}>
            <ActivityIndicator
              accessibilityLabel={t('payments.loadingPaymentSettings')}
              color={colors.accent}
            />
          </View>
        ) : null}

        {showSettingsTab && settingsLoadFailed ? (
          <View style={{ gap: 16 }}>
            <SurfaceCard>
              <InlineCardError message={payment.paymentLoadError} />
            </SurfaceCard>
            <Button
              title={t('common.tryAgain')}
              variant="secondary"
              onPress={() => {
                void payment.refetchPayments();
              }}
            />
          </View>
        ) : null}

        {showSettingsTab && settingsNeedsConnect && connectPres ? (
          <PaymentsStripeConnectSetupCard
            buttonTitle={connectPres.buttonTitle}
            description={connectPres.description}
            loading={connectSubmitting}
            title={connectPres.title}
            onConnectPress={() => {
              void onStripeConnectPress();
            }}
          />
        ) : null}

        {showSettingsTab && settingsReady ? (
          <>
            {saveError ? (
              <SurfaceCard>
                <InlineCardError message={getPaymentSaveUserMessage(saveError)} />
              </SurfaceCard>
            ) : null}

            <View style={styles.loadedStack}>
              {payment.gateServicelinkCheckout ? (
                <View style={styles.connectedRow}>
                  <Ionicons color="#22c55e" name="checkmark-circle" size={22} />
                  <View style={styles.connectedTitleCol}>
                    <AppText style={styles.connectedTitle}>{t('payments.youAreConnected')}</AppText>
                  </View>
                </View>
              ) : null}

              {payment.gateServicelinkCheckout ? (
                <SurfaceCard outlined padding="sm" style={styles.gateCard}>
                  <AppText style={styles.gateTitle}>{t('payments.turnOnPaymentsTitle')}</AppText>
                  <AppText style={styles.gateBody}>{t('payments.turnOnPaymentsBody')}</AppText>
                  <Button
                    fullWidth
                    loading={enableSubmitting}
                    title={enableSubmitting ? t('payments.enabling') : t('payments.turnOnPayments')}
                    variant="surfaceLight"
                    onPress={() => {
                      void onServicelinkEnablePress();
                    }}
                  />
                </SurfaceCard>
              ) : null}

              <View style={styles.cardsColumn}>
                {!payment.gateServicelinkCheckout ? (
                  <PaymentAcceptServicelinkCard
                    value={acceptServicelinkPayments}
                    onValueChange={setAcceptServicelinkPayments}
                  />
                ) : null}
                {!payment.gateServicelinkCheckout ? (
                  <PaymentStripeDashboardCard
                    stripeAccountId={payment.paymentAccount?.stripe_account_id ?? null}
                  />
                ) : null}
                <PaymentsTapToPaySection enablePromptSignal={tapToPayEnablePromptSignal} />
                <View
                  pointerEvents={settingsLocked || !acceptServicelinkPayments ? 'none' : 'auto'}
                  style={[
                    styles.checkoutDepositsStack,
                    (settingsLocked || !acceptServicelinkPayments) && styles.checkoutDepositsMuted,
                  ]}
                  testID="payments-checkout-deposits-stack"
                >
                  <PaymentHowCustomersPayCard
                    options={getCustomerPaymentMethodOptions()}
                    selectedId={selectedMethodId}
                    onSelectId={setSelectedMethodId}
                  />
                  <PaymentDepositsSection
                    depositAmount={depositAmount}
                    depositMode={depositMode}
                    requireDeposits={requireDeposits}
                    onDepositAmountChange={setDepositAmount}
                    onDepositModeChange={setDepositMode}
                    onRequireDepositsChange={handleRequireDepositsChange}
                  />
                  {showTaxSettings ? (
                    <PaymentTaxesSection
                      collectTax={collectTax}
                      taxRate={taxRate}
                      onCollectTaxChange={handleCollectTaxChange}
                      onTaxRateChange={setTaxRate}
                    />
                  ) : null}
                </View>
              </View>
            </View>
          </>
        ) : null}
      </ScrollView>

      {showSettingsTab && settingsReady ? (
        <View style={styles.saveBar}>
          <Button
            disabled={saveDisabled || settingsLocked}
            fullWidth
            loading={isSaving}
            title={isSaving ? t('payments.saving') : t('payments.saveChanges')}
            variant="surfaceLight"
            onPress={() => {
              void handleSaveAll();
            }}
          />
        </View>
      ) : null}

      {showSettingsTab && settingsNeedsConnect ? (
        <StripeConnectLaunchOverlay visible={connectSubmitting} />
      ) : null}
    </View>
  );
}
