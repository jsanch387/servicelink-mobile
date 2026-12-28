import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Animated,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Vibration,
  View,
} from 'react-native';
import {
  AppText,
  BottomSheetOverlayProvider,
  Button,
  InlineCardError,
  MembershipMark,
  ToastModalHost,
  useBottomSheetOverlay,
  useToast,
} from '../../../../components/ui';
import {
  scheduleSheetOpen,
  useModalFadeBackdropSlideSheet,
} from '../../../../components/ui/useModalFadeBackdropSlideSheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fireLightImpactHaptic } from '../../../../utils/feedbackHaptics';
import { SUBMIT_OUTCOME_SUCCESS } from '../../../../components/ui/submitOutcomeTokens';
import { FONT_FAMILIES, useTheme } from '../../../../theme';
import { safeUserFacingMessage } from '../../../../utils/safeUserFacingMessage';
import {
  getCompleteVisitFollowUpInfo,
  getCompleteVisitPaidRowLabel,
  resolveCompleteVisitDesignMock,
} from '../constants/bookingCompleteInvoiceDesignMock';
import { getCompleteVisitPaymentSettledBanner } from '../constants/completeVisitNotificationCopy';
import { getCompleteVisitSuccessCopy } from '../constants/completeVisitSuccessCopy';
import {
  buildCompleteVisitCheckoutFromSheetState,
  canSubmitJobCompletedCheckout,
} from '../utils/buildJobCompletedPayload';
import { CompleteVisitPaymentSkeleton } from './CompleteVisitPaymentSkeleton';
import { CompleteVisitSubmitOverlay } from './CompleteVisitSubmitOverlay';
import { CompleteVisitAddFeeSheet } from './CompleteVisitAddFeeSheet';
import { CompleteVisitReceiptEmailDialog } from './CompleteVisitReceiptEmailDialog';
import { CompleteVisitReceiptEmailNotice } from './CompleteVisitReceiptEmailNotice';
import { updateBookingCustomerContact } from '../api/updateBookingCustomerEmail';
import { getCompleteVisitReceiptContactCopy } from '../constants/completeVisitReceiptEmailCopy';
import { bookingsDetailsQueryKey } from '../../queryKeys';
import { useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { isValidEmailFormat } from '../../../../utils/email';
import { formatPhoneForDisplay, normalizePhoneForDatabase } from '../../../../utils/phone';
import {
  TapToPaySheet,
  TapToPayTipSheet,
  TAP_TO_PAY_RECEIPT_ROW_LABEL,
  buildTapToPaySessionFees,
  isTapToPayDevIntentPreviewEnabled,
  isTapToPayUiEnabled,
  TAP_TO_PAY_USE_TERMINAL_SDK,
  useTapToPayConnectReadiness,
  navigateToPaymentsSetup,
  TAP_TO_PAY_SETUP_ACCESSIBILITY_HINT,
  TAP_TO_PAY_MEMBER_NOT_READY_ACCESSIBILITY_HINT,
  TAP_TO_PAY_COLLECT_ACCESSIBILITY_HINT,
  TAP_TO_PAY_CHECKOUT_BUTTON_LABEL,
} from '../../../tap-to-pay';
import { useCustomerSmsAccess } from '../../../sms/hooks/useCustomerSmsAccess';
import { useTapToPayReaderPrewarm } from '../../../tap-to-pay/hooks/useTapToPayReaderPrewarm';
import { TapToPayCheckoutIcon } from '../../../tap-to-pay/components/TapToPayCheckoutIcon';
import { TapToPaySetupRequiredSheet } from '../../../tap-to-pay/components/TapToPaySetupRequiredSheet';
import { postTapToPayIntent } from '../../../tap-to-pay/api/postTapToPayIntent';
import { isTapToPayNativeRuntimeAvailable } from '../../../tap-to-pay/utils/isTapToPayNativeRuntimeAvailable';
import { formatTipUsd } from '../../../tap-to-pay/utils/tapToPayTip';
import { useAuth } from '../../../auth';
import { useShopAccess } from '../../../shop';
import {
  CompleteVisitMarkPaidSheet,
  getInPersonPaymentRowLabel,
} from './CompleteVisitMarkPaidSheet';
import { CompleteVisitBreakdownCard } from './CompleteVisitBreakdownCard';
import { FORCE_SHOW_RECEIPT_CONTACT_DIALOG } from '../constants/markCompleteFeatureFlags';

function formatUsd(amount) {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(safe);
}

/**
 * @param {{
 *   adjustments: Array<{ id: string; label: string; amount: number }>;
 *   onAddFee: (fee: { id?: string; label: string; amount: number }) => void;
 *   onRemoveFee: (id: string) => void;
 *   onTapToPaySuccess: (result: {
 *     amountCents: number;
 *     paymentIntentId: string | null;
 *     tipCents?: number;
 *   }) => void | Promise<void>;
 *   tapToPayAmount: number;
 *   bookingId?: string | null;
 *   accessToken?: string | null;
 *   showTapToPay?: boolean;
 *   merchantDisplayName?: string | null;
 *   tapToPayPrewarmConnectParams?: { terminalLocationId: string; stripeAccountId: string } | null;
 *   tapToPayConnectReady?: boolean;
 *   tapToPayConnectLoading?: boolean;
 *   onTapToPaySetupPress?: () => void;
 *   isTeamMember?: boolean;
 *   onMarkPaidInPerson: (method: string, amount: number) => void;
 *   tipCents?: number;
 *   onTipChange?: (tipCents: number) => void;
 *   amountDue: number;
 *   subtotal: number;
 *   paidOnline: number;
 *   inPersonPayment: { method: string; amount: number } | null;
 *   onlinePaidRowLabel: string | null;
 *   showCollectActions: boolean;
 *   followUpInfo: { visible: boolean; message: string; iconName: string };
 *   iosKeyboardScrollPadding: number;
 *   lineItems: Array<{ id: string; label: string; sublabel?: string | null; amount: number; kind?: string }>;
 *   savedReceiptEmail: string;
 *   savedReceiptPhone: string;
 *   onPressAddReceiptContact: () => void;
 *   showReceiptContactNotice?: boolean;
 *   isMembershipVisit?: boolean;
 * }} props
 */
function CompleteVisitDesignBody({
  adjustments,
  onAddFee,
  onRemoveFee,
  onTapToPaySuccess,
  tapToPayAmount,
  bookingId = null,
  accessToken = null,
  showTapToPay = false,
  merchantDisplayName = null,
  tapToPayPrewarmConnectParams = null,
  tapToPayConnectReady = false,
  tapToPayConnectLoading = false,
  onTapToPaySetupPress,
  isTeamMember = false,
  tipCents = 0,
  onTipChange,
  amountDue,
  subtotal,
  paidOnline,
  inPersonPayment,
  onlinePaidRowLabel,
  showCollectActions,
  followUpInfo,
  iosKeyboardScrollPadding,
  onMarkPaidInPerson,
  lineItems,
  savedReceiptEmail,
  savedReceiptPhone,
  onPressAddReceiptContact,
  showReceiptContactNotice = false,
  isMembershipVisit = false,
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const overlay = useBottomSheetOverlay();
  const [setupSheetVisible, setSetupSheetVisible] = useState(false);

  useEffect(() => () => overlay?.hide(), [overlay]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        column: {
          flex: 1,
          minHeight: 0,
        },
        topBlock: {
          gap: 16,
          paddingHorizontal: 16,
          paddingTop: 16,
        },
        breakdownScroll: {
          flex: 1,
          minHeight: 0,
        },
        breakdownScrollContent: {
          gap: 16,
          paddingBottom: 16,
          paddingHorizontal: 16,
          paddingTop: 10,
        },
        hero: {
          alignItems: 'center',
          gap: 10,
          paddingBottom: 4,
          paddingTop: 0,
        },
        heroLabel: {
          color: colors.textMuted,
          fontSize: 16,
          fontWeight: '500',
        },
        heroAmount: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.bold,
          fontSize: 56,
          fontWeight: '700',
          letterSpacing: -1.4,
          lineHeight: 64,
        },
        feeActionRow: {
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'flex-end',
          width: '100%',
        },
        feeAction: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 4,
        },
        feeIconCol: {
          alignItems: 'center',
          height: 18,
          justifyContent: 'center',
          width: 18,
        },
        feeActionLabel: {
          color: colors.text,
          fontSize: 15,
          fontWeight: '600',
          letterSpacing: -0.2,
          lineHeight: 18,
        },
        paymentFooter: {
          gap: 10,
          paddingHorizontal: 16,
          paddingTop: 12,
        },
        testingModeBanner: {
          alignItems: 'flex-start',
          backgroundColor: 'rgba(255, 159, 10, 0.16)',
          borderRadius: 12,
          flexDirection: 'row',
          gap: 10,
          paddingHorizontal: 12,
          paddingVertical: 10,
        },
        testingModeIconCol: {
          alignItems: 'center',
          height: 20,
          justifyContent: 'center',
          width: 20,
        },
        testingModeTextCol: {
          flex: 1,
          gap: 2,
          minWidth: 0,
        },
        testingModeTitle: {
          color: '#FF9F0A',
          fontSize: 15,
          fontWeight: '700',
          letterSpacing: -0.2,
        },
        testingModeDetail: {
          color: colors.text,
          fontSize: 13,
          fontWeight: '500',
          lineHeight: 18,
        },
        paidBanner: {
          alignItems: 'center',
          backgroundColor: SUBMIT_OUTCOME_SUCCESS.ring,
          borderRadius: 12,
          flexDirection: 'row',
          gap: 12,
          marginBottom: 12,
          paddingHorizontal: 14,
          paddingVertical: 12,
        },
        paidBannerTextWrap: {
          flex: 1,
          gap: 2,
          minWidth: 0,
        },
        paidBannerTitle: {
          color: colors.text,
          fontSize: 15,
          fontWeight: '700',
          letterSpacing: -0.15,
        },
        paidBannerDetail: {
          color: colors.textSecondary,
          fontSize: 13,
          fontWeight: '500',
          lineHeight: 18,
        },
        membershipTotalHint: {
          color: colors.textMuted ?? colors.placeholder,
          fontSize: 13,
          fontWeight: '500',
          letterSpacing: -0.1,
        },
        membershipTotalHintRow: {
          alignItems: 'center',
          flexDirection: 'row',
          marginTop: 8,
        },
        followUpRow: {
          marginTop: 2,
          width: '100%',
        },
        followUpText: {
          color: colors.placeholder,
          fontSize: 12,
          fontWeight: '400',
          lineHeight: 16,
          textAlign: 'center',
          width: '100%',
        },
      }),
    [colors],
  );

  const openAddFeeSheet = () => {
    Keyboard.dismiss();
    overlay?.show(
      <CompleteVisitAddFeeSheet
        amountDue={amountDue}
        items={adjustments}
        tipCents={tipCents}
        onAdd={onAddFee}
        onClose={() => overlay.hide()}
        onRemove={onRemoveFee}
        onTipChange={onTipChange}
      />,
    );
  };

  const openTapToPaySheet = useCallback(
    async (tipCents) => {
      Keyboard.dismiss();
      if (!isTapToPayNativeRuntimeAvailable()) {
        if (!isTapToPayDevIntentPreviewEnabled()) {
          Alert.alert(
            t('bookings.complete.developmentBuildRequired', {
              defaultValue: 'Development build required',
            }),
            t('bookings.complete.tapToPayNeedsDevBuild', {
              defaultValue:
                'Tap to Pay needs a development build with Stripe Terminal. It is not available in Expo Go.',
            }),
          );
          return;
        }
        if (!accessToken || !bookingId) {
          Alert.alert(
            'Tap to Pay',
            t('bookings.complete.signInAgainToCreatePayment', {
              defaultValue: 'Sign in again to create the payment.',
            }),
          );
          return;
        }
        const sessionFees = buildTapToPaySessionFees(adjustments);
        const result = await postTapToPayIntent(accessToken, bookingId, sessionFees, tipCents);
        overlay?.hide();
        if (!result.ok) {
          Alert.alert('Tap to Pay', result.error.message);
          return;
        }
        Alert.alert(
          t('bookings.complete.paymentCreated', { defaultValue: 'Payment created' }),
          t('bookings.complete.paymentReadyInStripe', {
            amount: formatTipUsd(result.amountCents),
            paymentIntentId: result.paymentIntentId,
            defaultValue:
              '{{amount}} is ready in Stripe.\n\n{{paymentIntentId}}\n\nThis simulator can’t read a card, so the visit stays unpaid.',
          }),
        );
        return;
      }
      const sessionFees = buildTapToPaySessionFees(adjustments);
      overlay?.show(
        <TapToPaySheet
          accessToken={accessToken}
          amountDue={amountDue + tipCents / 100}
          bookingId={bookingId}
          merchantDisplayName={merchantDisplayName}
          prewarmConnectParams={tapToPayPrewarmConnectParams}
          sessionFees={sessionFees}
          tipCents={tipCents}
          onClose={() => overlay.hide()}
          onSuccess={(result) => onTapToPaySuccess({ ...result, tipCents })}
        />,
      );
    },
    [
      accessToken,
      adjustments,
      amountDue,
      bookingId,
      merchantDisplayName,
      onTapToPaySuccess,
      overlay,
      t,
      tapToPayPrewarmConnectParams,
    ],
  );

  const openTapToPayTipSheet = useCallback(() => {
    Keyboard.dismiss();
    const baseCents = Math.max(0, Math.round(amountDue * 100));
    overlay?.show(
      <TapToPayTipSheet
        amountDueCents={baseCents}
        onClose={() => overlay.hide()}
        onContinue={(tipCents) => openTapToPaySheet(tipCents)}
      />,
    );
  }, [amountDue, openTapToPaySheet, overlay]);

  const canUseTapToPay = tapToPayConnectReady && !tapToPayConnectLoading;
  const hasReceiptEmailForTapToPay = isValidEmailFormat(savedReceiptEmail);
  const hasReceiptPhoneForTapToPay = Boolean(normalizePhoneForDatabase(savedReceiptPhone));
  const hasReceiptContactForTapToPay = hasReceiptEmailForTapToPay || hasReceiptPhoneForTapToPay;
  const tapToPayNeedsReceiptContact = showReceiptContactNotice && !hasReceiptContactForTapToPay;

  const handleTapToPayPress = useCallback(() => {
    if (tapToPayConnectLoading || tapToPayNeedsReceiptContact) {
      return;
    }
    fireLightImpactHaptic();
    if (canUseTapToPay) {
      if (tipCents > 0) {
        void openTapToPaySheet(tipCents);
        return;
      }
      openTapToPayTipSheet();
      return;
    }
    setSetupSheetVisible(true);
  }, [
    canUseTapToPay,
    openTapToPaySheet,
    openTapToPayTipSheet,
    tapToPayConnectLoading,
    tapToPayNeedsReceiptContact,
    tipCents,
  ]);

  const handleSetupPaymentsPress = useCallback(() => {
    setSetupSheetVisible(false);
    onTapToPaySetupPress?.();
  }, [onTapToPaySetupPress]);

  const openMarkPaidSheet = () => {
    fireLightImpactHaptic();
    Keyboard.dismiss();
    const collectedCents = Math.max(0, Math.round(amountDue * 100)) + Math.max(0, tipCents);
    overlay?.show(
      <CompleteVisitMarkPaidSheet
        amountDue={collectedCents / 100}
        tipCents={tipCents}
        onClose={() => overlay.hide()}
        onConfirm={(method) => onMarkPaidInPerson(method, collectedCents / 100)}
      />,
    );
  };

  const isPaymentSettled = amountDue <= 0;
  const canEditFees = !isPaymentSettled;

  /** @type {Array<{ id: string; label: string; amount: number }>} */
  const appliedPayments = [];
  if (onlinePaidRowLabel && paidOnline > 0) {
    appliedPayments.push({ id: 'paid-online', label: onlinePaidRowLabel, amount: paidOnline });
  }
  if (tapToPayAmount > 0) {
    appliedPayments.push({
      id: 'tap-to-pay',
      label: TAP_TO_PAY_RECEIPT_ROW_LABEL,
      amount: tapToPayAmount,
    });
  }
  if (inPersonPayment && inPersonPayment.amount > 0) {
    appliedPayments.push({
      id: 'in-person',
      label: getInPersonPaymentRowLabel(inPersonPayment.method),
      amount: inPersonPayment.amount,
    });
  }

  const paymentSettledBanner = isPaymentSettled
    ? getCompleteVisitPaymentSettledBanner({
        paidOnline,
        subtotal,
        tapToPayAmount,
        inPersonPayment,
        isMembershipVisit,
      })
    : null;

  return (
    <>
      <View style={styles.column}>
        <View style={styles.topBlock}>
          {paymentSettledBanner ? (
            <View style={styles.paidBanner}>
              <Ionicons color={SUBMIT_OUTCOME_SUCCESS.color} name="checkmark-circle" size={28} />
              <View style={styles.paidBannerTextWrap}>
                <AppText style={styles.paidBannerTitle}>{paymentSettledBanner.title}</AppText>
                {paymentSettledBanner.detail ? (
                  <AppText style={styles.paidBannerDetail}>{paymentSettledBanner.detail}</AppText>
                ) : null}
              </View>
            </View>
          ) : null}

          {amountDue > 0 ? (
            <View style={styles.hero}>
              <AppText style={styles.heroLabel}>{t('bookings.complete.amountDue')}</AppText>
              <AppText style={styles.heroAmount}>{formatUsd(amountDue)}</AppText>
            </View>
          ) : null}

          {isMembershipVisit ? (
            <View style={styles.membershipTotalHintRow}>
              <AppText style={styles.membershipTotalHint}>
                {t('bookings.subscriptionAppointment')}
              </AppText>
              <MembershipMark />
            </View>
          ) : null}

          {showReceiptContactNotice ? (
            <CompleteVisitReceiptEmailNotice onPressAddContact={onPressAddReceiptContact} />
          ) : null}

          {canEditFees ? (
            <View style={styles.feeActionRow}>
              <Pressable accessibilityRole="button" hitSlop={8} onPress={openAddFeeSheet}>
                <View style={styles.feeAction}>
                  <View style={styles.feeIconCol}>
                    <Ionicons color={colors.text} name="add" size={18} />
                  </View>
                  <AppText style={styles.feeActionLabel}>
                    {t('bookings.complete.feeDiscountOrTip')}
                  </AppText>
                </View>
              </Pressable>
            </View>
          ) : null}
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.breakdownScrollContent,
            { paddingBottom: 16 + iosKeyboardScrollPadding },
          ]}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator
          style={styles.breakdownScroll}
        >
          <CompleteVisitBreakdownCard
            adjustments={adjustments}
            appliedPayments={appliedPayments}
            formatUsd={formatUsd}
            lineItems={lineItems}
            tipAmount={tipCents / 100}
            total={subtotal}
          />

          {followUpInfo.visible ? (
            <View style={styles.followUpRow}>
              <AppText style={styles.followUpText}>{followUpInfo.message}</AppText>
            </View>
          ) : null}
        </ScrollView>
      </View>
      {showCollectActions ? (
        <View style={[styles.paymentFooter, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          {isTapToPayDevIntentPreviewEnabled() ? (
            <View accessibilityRole="text" style={styles.testingModeBanner}>
              <View style={styles.testingModeIconCol}>
                <Ionicons color="#FF9F0A" name="warning" size={18} />
              </View>
              <View style={styles.testingModeTextCol}>
                <AppText style={styles.testingModeTitle}>
                  {t('bookings.complete.testingMode', { defaultValue: 'Testing mode' })}
                </AppText>
                <AppText style={styles.testingModeDetail}>
                  {t('bookings.complete.testingModeDetail', {
                    defaultValue: 'Charge creates the Stripe payment and leaves this visit unpaid.',
                  })}
                </AppText>
              </View>
            </View>
          ) : null}
          {showTapToPay ? (
            <Button
              accessibilityHint={
                tapToPayNeedsReceiptContact
                  ? t('bookings.complete.addContactToUseTapToPay', {
                      defaultValue: 'Add a customer email or phone below to use Tap to Pay',
                    })
                  : canUseTapToPay
                    ? TAP_TO_PAY_COLLECT_ACCESSIBILITY_HINT
                    : isTeamMember
                      ? TAP_TO_PAY_MEMBER_NOT_READY_ACCESSIBILITY_HINT
                      : TAP_TO_PAY_SETUP_ACCESSIBILITY_HINT
              }
              disabled={tapToPayConnectLoading || tapToPayNeedsReceiptContact}
              fullWidth
              iconNode={<TapToPayCheckoutIcon size={22} />}
              loading={tapToPayConnectLoading}
              title={TAP_TO_PAY_CHECKOUT_BUTTON_LABEL}
              variant="surfaceLight"
              onPress={handleTapToPayPress}
            />
          ) : null}
          <Button
            fullWidth
            title={t('bookings.complete.markAsPaid')}
            variant="secondary"
            onPress={openMarkPaidSheet}
          />
        </View>
      ) : null}
      <TapToPaySetupRequiredSheet
        isMember={isTeamMember}
        visible={setupSheetVisible}
        onRequestClose={() => setSetupSheetVisible(false)}
        onSetupPress={handleSetupPaymentsPress}
      />
    </>
  );
}

/**
 * Full-screen complete visit flow — receipt, add fee, tap to pay, mark paid.
 *
 * @param {{
 *   visible: boolean;
 *   onRequestClose: () => void;
 *   visitModel?: import('../utils/buildCompleteVisitModel').CompleteVisitModel | null;
 *   isLoading?: boolean;
 *   loadError?: string | null;
 *   onComplete?: (
 *     checkout: import('../utils/buildJobCompletedPayload').CompleteVisitCheckoutState,
 *   ) => void | Promise<void>;
 *   bookingId?: string | null;
 * }} props
 */
export function BookingCompleteVisitSheet({
  visible,
  onRequestClose,
  visitModel = null,
  isLoading = false,
  loadError = null,
  onComplete,
  bookingId = null,
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { session } = useAuth();
  const { isMember } = useShopAccess();
  const toast = useToast();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const accessToken = session?.access_token ?? null;
  const { canUseSms } = useCustomerSmsAccess();
  const {
    isConnectReady: tapToPayConnectReady,
    isLoading: tapToPayConnectLoading,
    merchantDisplayName,
    terminalLocationId,
    stripeAccountId,
    refetch: refetchTapToPayConnectReadiness,
  } = useTapToPayConnectReadiness();
  const showTapToPay = isTapToPayUiEnabled();
  const isDesignPreview = !visitModel && !isLoading && !loadError;
  const designPreviewModel = useMemo(
    () => (isDesignPreview ? resolveCompleteVisitDesignMock() : null),
    [isDesignPreview],
  );
  const resolvedModel = visitModel ?? designPreviewModel;

  const { prepareOpen, runOpen, runClose, backdropStyle, sheetStyle } =
    useModalFadeBackdropSlideSheet();
  const [mounted, setMounted] = useState(visible);
  const [iosKeyboardScrollPadding, setIosKeyboardScrollPadding] = useState(0);

  const [adjustments, setAdjustments] = useState(
    /** @type {Array<{ id: string; label: string; amount: number; kind?: 'fee' | 'discount' }>} */ ([]),
  );
  const didSeedAdjustmentsRef = useRef(false);
  const [tapToPayAmount, setTapToPayAmount] = useState(0);
  const [inPersonPayment, setInPersonPayment] = useState(
    /** @type {{ method: string; amount: number } | null} */ (null),
  );
  const [stripePaymentIntentId, setStripePaymentIntentId] = useState(
    /** @type {string | null} */ (null),
  );
  const [tapToPayTipCents, setTapToPayTipCents] = useState(0);
  const [visitTipCents, setVisitTipCents] = useState(0);
  const [submitPhase, setSubmitPhase] = useState(
    /** @type {'idle' | 'pending' | 'success' | 'error'} */ ('idle'),
  );
  const [submitError, setSubmitError] = useState('');
  const [receiptEmailDraft, setReceiptEmailDraft] = useState('');
  const [savedReceiptEmail, setSavedReceiptEmail] = useState('');
  const [receiptPhoneDraft, setReceiptPhoneDraft] = useState('');
  const [savedReceiptPhone, setSavedReceiptPhone] = useState('');
  const [receiptContactDialogVisible, setReceiptContactDialogVisible] = useState(false);
  const completeTimeoutRef = useRef(/** @type {ReturnType<typeof setTimeout> | null} */ (null));

  const MOCK_COMPLETE_MS = 2400;

  useEffect(() => {
    if (visible) {
      void refetchTapToPayConnectReadiness();
    }
  }, [refetchTapToPayConnectReadiness, visible]);

  useEffect(() => {
    if (visible && FORCE_SHOW_RECEIPT_CONTACT_DIALOG) {
      setReceiptContactDialogVisible(true);
    }
  }, [visible]);

  useEffect(() => {
    if (visible) {
      prepareOpen();
      setMounted(true);
    }
  }, [visible, prepareOpen]);

  useEffect(() => {
    if (!mounted) {
      return undefined;
    }
    if (visible) {
      return scheduleSheetOpen(runOpen);
    }
    runClose(() => setMounted(false));
    return undefined;
  }, [mounted, visible, runOpen, runClose]);

  useEffect(() => {
    if (!visible) {
      didSeedAdjustmentsRef.current = false;
      return;
    }
    if (didSeedAdjustmentsRef.current || !visitModel) {
      return;
    }
    const saved = visitModel.adjustments;
    if (!Array.isArray(saved)) {
      return;
    }
    didSeedAdjustmentsRef.current = true;
    if (saved.length > 0) {
      setAdjustments(saved);
    }
  }, [visible, visitModel]);

  useEffect(() => {
    if (!visible) {
      setIosKeyboardScrollPadding(0);
      setAdjustments([]);
      setTapToPayAmount(0);
      setInPersonPayment(null);
      setStripePaymentIntentId(null);
      setTapToPayTipCents(0);
      setVisitTipCents(0);
      setSubmitPhase('idle');
      setSubmitError('');
      setReceiptEmailDraft('');
      setSavedReceiptEmail('');
      setReceiptPhoneDraft('');
      setSavedReceiptPhone('');
      setReceiptContactDialogVisible(false);
      if (completeTimeoutRef.current) {
        clearTimeout(completeTimeoutRef.current);
        completeTimeoutRef.current = null;
      }
    }
  }, [visible]);

  useEffect(
    () => () => {
      if (completeTimeoutRef.current) {
        clearTimeout(completeTimeoutRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (Platform.OS !== 'ios') {
      return undefined;
    }
    const onShow = (e) => {
      setIosKeyboardScrollPadding(Math.max(0, e?.endCoordinates?.height ?? 0));
    };
    const onHide = () => setIosKeyboardScrollPadding(0);
    const subShow = Keyboard.addListener('keyboardWillShow', onShow);
    const subHide = Keyboard.addListener('keyboardWillHide', onHide);
    return () => {
      subShow.remove();
      subHide.remove();
    };
  }, []);

  const hasResolvedVisitModel = Boolean(resolvedModel);
  const modelCustomerEmail = String(resolvedModel?.customerEmail ?? '').trim();
  const modelCustomerPhone = normalizePhoneForDatabase(resolvedModel?.customerPhone) || '';

  useEffect(() => {
    if (!visible || !hasResolvedVisitModel) {
      return;
    }
    setSavedReceiptEmail(modelCustomerEmail);
    setReceiptEmailDraft(modelCustomerEmail);
    setSavedReceiptPhone(modelCustomerPhone);
    setReceiptPhoneDraft(formatPhoneForDisplay(modelCustomerPhone) || modelCustomerPhone);
    // Contact field values only — avoid depending on the whole model object so a
    // phone-only save is not wiped when the model identity changes with the same empty phone.
  }, [hasResolvedVisitModel, modelCustomerEmail, modelCustomerPhone, visible]);

  const subtotal = useMemo(() => {
    if (!resolvedModel) {
      return 0;
    }
    const base = resolvedModel.lineItems.reduce((sum, item) => sum + item.amount, 0);
    const adj = adjustments.reduce((sum, item) => sum + item.amount, 0);
    return base + adj;
  }, [adjustments, resolvedModel]);

  const paidOnline = resolvedModel?.paidOnline ?? 0;
  const inPersonPaid = inPersonPayment?.amount ?? 0;
  const amountDue = Math.max(0, subtotal - paidOnline - tapToPayAmount - inPersonPaid);

  const isPaidInFullOnline =
    Boolean(resolvedModel?.isPaidInFullOnline) &&
    amountDue <= 0 &&
    tapToPayAmount <= 0 &&
    inPersonPaid <= 0;

  const onlinePaidRowLabel = useMemo(() => {
    if (paidOnline <= 0) {
      return null;
    }
    if (isPaidInFullOnline) {
      return t('bookings.paidOnline');
    }
    return getCompleteVisitPaidRowLabel(paidOnline, amountDue);
  }, [amountDue, isPaidInFullOnline, paidOnline, t]);

  const showCollectActions = amountDue > 0;
  const hasSavedReceiptEmail = isValidEmailFormat(savedReceiptEmail);
  const hasSavedReceiptPhone = Boolean(normalizePhoneForDatabase(savedReceiptPhone));
  const customerAllowsSms = resolvedModel?.showSmsOptOut !== true;
  // A phone typed into the receipt form only means a text when this owner can text
  // and the customer has not opted out.
  const canTextSavedReceiptPhone = canUseSms && hasSavedReceiptPhone && customerAllowsSms;
  const showReceiptContactNotice =
    showTapToPay && showCollectActions && !hasSavedReceiptEmail && !hasSavedReceiptPhone;

  const followUpShowReviewSms = resolvedModel?.showReviewSms ?? false;
  const followUpInfo = resolvedModel
    ? getCompleteVisitFollowUpInfo({
        showInvoiceEmail: hasSavedReceiptEmail,
        showReviewSms: followUpShowReviewSms || canTextSavedReceiptPhone,
        showReviewEmail:
          hasSavedReceiptEmail && !followUpShowReviewSms && !canTextSavedReceiptPhone,
        showReviewInvite: resolvedModel.showReviewInvite !== false,
        smsOptedOut: Boolean(resolvedModel.showSmsOptOut) && !hasSavedReceiptEmail,
      })
    : { visible: false, message: '', iconName: 'information-circle-outline' };

  const successCopy = getCompleteVisitSuccessCopy();
  const receiptCopy = getCompleteVisitReceiptContactCopy();

  const handleSaveReceiptContact = useCallback(
    async (contactInput) => {
      const email = String(contactInput?.email ?? '').trim();
      const phone = String(contactInput?.phone ?? '').trim();
      const emailOk = isValidEmailFormat(email);
      const phoneDigits = normalizePhoneForDatabase(phone) || '';
      if (!emailOk && !phoneDigits) {
        toast.error(receiptCopy.invalidToast);
        throw new Error('invalid_contact');
      }

      if (isDesignPreview) {
        if (emailOk) {
          setSavedReceiptEmail(email);
          setReceiptEmailDraft(email);
        }
        if (phoneDigits) {
          setSavedReceiptPhone(phoneDigits);
          setReceiptPhoneDraft(formatPhoneForDisplay(phoneDigits) || phoneDigits);
        }
        setReceiptContactDialogVisible(false);
        Keyboard.dismiss();
        return;
      }

      const id = bookingId?.trim();
      if (!id) {
        throw new Error('missing_booking');
      }

      const cached = queryClient.getQueryData(bookingsDetailsQueryKey(id));
      const customerId =
        cached && typeof cached === 'object' && cached.customer_id
          ? String(cached.customer_id).trim()
          : null;
      const businessId =
        cached && typeof cached === 'object' && cached.business_id
          ? String(cached.business_id).trim()
          : null;

      const {
        error,
        email: savedEmail,
        phone: savedPhone,
      } = await updateBookingCustomerContact(
        id,
        {
          email: emailOk ? email : null,
          phone: phoneDigits || null,
        },
        {
          businessId,
          customerId,
        },
      );
      if (error) {
        toast.error(error.message ?? receiptCopy.saveErrorToast);
        throw error;
      }

      if (savedEmail) {
        setSavedReceiptEmail(savedEmail);
        setReceiptEmailDraft(savedEmail);
      }
      if (savedPhone) {
        setSavedReceiptPhone(savedPhone);
        setReceiptPhoneDraft(formatPhoneForDisplay(savedPhone) || savedPhone);
      }
      queryClient.setQueryData(bookingsDetailsQueryKey(id), (old) =>
        old && typeof old === 'object'
          ? {
              ...old,
              ...(savedEmail ? { customer_email: savedEmail } : null),
              ...(savedPhone ? { customer_phone: savedPhone } : null),
            }
          : old,
      );
      setReceiptContactDialogVisible(false);
      Keyboard.dismiss();
    },
    [bookingId, isDesignPreview, queryClient, receiptCopy, toast],
  );

  const tapToPayBlocksComplete =
    tapToPayAmount > 0 && !stripePaymentIntentId?.trim() && !isDesignPreview;
  const checkoutSubmitReady = canSubmitJobCompletedCheckout({
    tapToPayAmount,
    stripePaymentIntentId,
    isDesignPreview,
  });
  const canCompleteVisit = amountDue <= 0 && checkoutSubmitReady && !tapToPayBlocksComplete;

  const completeHint = useMemo(() => {
    if (amountDue > 0) {
      return t('bookings.complete.collectToComplete');
    }
    if (tapToPayBlocksComplete) {
      return t('bookings.complete.tapToPayDidNotFinish');
    }
    return null;
  }, [amountDue, t, tapToPayBlocksComplete]);

  const isSubmitting = submitPhase === 'pending';
  const isSuccess = submitPhase === 'success';
  const isSubmitError = submitPhase === 'error';
  const showSubmitOverlay = isSubmitting || isSuccess || isSubmitError;
  const successFooterInset = 12 + 52 + Math.max(insets.bottom, 12);

  const handleMarkPaidInPerson = (method, amount) => {
    setInPersonPayment({ method, amount });
    clearTapToPayState();
  };

  const clearTapToPayState = () => {
    setTapToPayAmount(0);
    setStripePaymentIntentId(null);
    setTapToPayTipCents(0);
  };

  const handleTapToPaySuccess = async ({ amountCents, paymentIntentId, tipCents = 0 }) => {
    const amount = amountCents / 100;
    const intentId = paymentIntentId?.trim() || null;
    const resolvedTipCents = Math.max(0, Math.round(Number(tipCents) || 0));
    setTapToPayAmount(amount);
    setTapToPayTipCents(resolvedTipCents);
    setInPersonPayment(null);
    setStripePaymentIntentId(intentId);

    if (intentId && TAP_TO_PAY_USE_TERMINAL_SDK && onComplete) {
      try {
        setSubmitPhase('pending');
        const checkout = buildCompleteVisitCheckoutFromSheetState({
          adjustments,
          tapToPayAmount: amount,
          inPersonPayment: null,
          stripePaymentIntentId: intentId,
          tipCents: resolvedTipCents,
        });
        await onComplete(checkout);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        setSubmitPhase('success');
      } catch (err) {
        const message = safeUserFacingMessage(err, {
          fallback: t('bookings.complete.visitCouldNotBeCompleted', {
            defaultValue: 'The visit could not be completed.',
          }),
        });
        setSubmitError(
          t('bookings.complete.cardChargedFinishVisit', {
            message,
            defaultValue:
              "{{message}}\n\nThe card was charged. Tap Complete to finish the visit. Don't charge the card again.",
          }),
        );
        setSubmitPhase('error');
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      }
    }
  };

  const handleAddFee = (fee) => {
    clearTapToPayState();
    setAdjustments((prev) => [
      ...prev,
      {
        id: fee.id || `adj-${Date.now()}`,
        label: fee.label,
        amount: fee.amount,
        kind: fee.amount < 0 ? 'discount' : 'fee',
      },
    ]);
  };

  const handleRemoveFee = (id) => {
    clearTapToPayState();
    setAdjustments((prev) => prev.filter((item) => item.id !== id));
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          flex: 1,
        },
        sheet: {
          backgroundColor: colors.shell,
          flex: 1,
        },
        header: {
          alignItems: 'center',
          borderBottomColor: colors.border,
          borderBottomWidth: StyleSheet.hairlineWidth,
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingBottom: 12,
          paddingHorizontal: 8,
        },
        headerSide: {
          alignItems: 'center',
          height: 40,
          justifyContent: 'center',
          width: 40,
        },
        headerTitleCol: {
          flex: 1,
          justifyContent: 'center',
          minWidth: 0,
        },
        headerTitle: {
          color: colors.text,
          fontSize: 17,
          fontWeight: '700',
          letterSpacing: -0.25,
          textAlign: 'center',
        },
        bodyFlex: {
          flex: 1,
          position: 'relative',
        },
        errorWrap: {
          paddingHorizontal: 16,
          paddingTop: 16,
        },
        footer: {
          borderTopColor: colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          gap: 8,
          paddingHorizontal: 16,
          paddingTop: 12,
        },
        completeButtonBlocked: {
          opacity: 0.45,
        },
        footerOverlay: {
          backgroundColor: colors.shell,
          bottom: 0,
          left: 0,
          position: 'absolute',
          right: 0,
          zIndex: 12,
        },
      }),
    [colors],
  );

  const handleClose = () => {
    if (isSubmitting) {
      return;
    }
    runClose(onRequestClose);
  };

  const handleTapToPaySetupPress = useCallback(() => {
    if (isSubmitting || isDesignPreview) {
      return;
    }
    runClose(() => {
      onRequestClose();
      navigateToPaymentsSetup(navigation);
    });
  }, [isDesignPreview, isSubmitting, navigation, onRequestClose, runClose]);

  const handleCompleteVisit = useCallback(async () => {
    if (submitPhase !== 'idle' || !resolvedModel || amountDue > 0) {
      return;
    }
    Keyboard.dismiss();
    setSubmitPhase('pending');

    if (isDesignPreview || !onComplete) {
      completeTimeoutRef.current = setTimeout(() => {
        completeTimeoutRef.current = null;
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {
          if (Platform.OS === 'android') {
            Vibration.vibrate(40);
          }
        });
        setSubmitPhase('success');
      }, MOCK_COMPLETE_MS);
      return;
    }

    try {
      const checkout = buildCompleteVisitCheckoutFromSheetState({
        adjustments,
        tapToPayAmount,
        inPersonPayment,
        stripePaymentIntentId,
        tipCents: tapToPayAmount > 0 ? tapToPayTipCents : visitTipCents,
      });
      await onComplete(checkout);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {
        if (Platform.OS === 'android') {
          Vibration.vibrate(40);
        }
      });
      setSubmitPhase('success');
    } catch (err) {
      setSubmitError(
        safeUserFacingMessage(err, {
          fallback: t('bookings.complete.couldNotCompleteVisitTryAgain', {
            defaultValue: 'Could not complete this visit. Try again.',
          }),
        }),
      );
      setSubmitPhase('error');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    }
  }, [
    MOCK_COMPLETE_MS,
    adjustments,
    amountDue,
    inPersonPayment,
    isDesignPreview,
    onComplete,
    resolvedModel,
    stripePaymentIntentId,
    submitPhase,
    tapToPayAmount,
    tapToPayTipCents,
    t,
    visitTipCents,
  ]);

  const handleCompletePress = useCallback(() => {
    if (!canCompleteVisit) {
      toast.error(completeHint ?? t('bookings.complete.collectToComplete'));
      return;
    }
    fireLightImpactHaptic();
    void handleCompleteVisit();
  }, [canCompleteVisit, completeHint, handleCompleteVisit, t, toast]);

  const handleDoneAfterSuccess = () => {
    handleClose();
  };

  const handleDismissSubmitError = () => {
    setSubmitPhase('idle');
    setSubmitError('');
  };

  const resolvedTapToPayConnectReady = isDesignPreview ? true : tapToPayConnectReady;
  const resolvedTapToPayConnectLoading = isDesignPreview ? false : tapToPayConnectLoading;

  const tapToPayPrewarmConnectParams = useMemo(() => {
    const locationId = terminalLocationId?.trim() ?? '';
    const accountId = stripeAccountId?.trim() ?? '';
    if (!locationId || !accountId) {
      return null;
    }
    return { terminalLocationId: locationId, stripeAccountId: accountId };
  }, [stripeAccountId, terminalLocationId]);

  useTapToPayReaderPrewarm({
    enabled:
      visible &&
      showCollectActions &&
      showTapToPay &&
      resolvedTapToPayConnectReady &&
      !isDesignPreview,
    connectParams: tapToPayPrewarmConnectParams,
    merchantDisplayName,
    reason: 'complete_sheet',
  });

  if (!mounted) {
    return null;
  }

  return (
    <Modal animationType="none" transparent visible={mounted} onRequestClose={handleClose}>
      <BottomSheetOverlayProvider>
        <View style={styles.root}>
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFillObject,
              backdropStyle,
              { backgroundColor: colors.shell },
            ]}
          />
          <Animated.View style={[styles.sheet, sheetStyle, { paddingTop: insets.top }]}>
            {!showSubmitOverlay ? (
              <View style={styles.header}>
                <Pressable
                  accessibilityLabel={t('common.close')}
                  accessibilityRole="button"
                  hitSlop={8}
                  style={styles.headerSide}
                  onPress={handleClose}
                >
                  <Ionicons color={colors.textMuted} name="close" size={24} />
                </Pressable>
                <View style={styles.headerTitleCol}>
                  <AppText numberOfLines={1} style={styles.headerTitle}>
                    {t('bookings.complete.payment')}
                  </AppText>
                </View>
                <View style={styles.headerSide} />
              </View>
            ) : null}

            <View style={styles.bodyFlex}>
              {isLoading ? <CompleteVisitPaymentSkeleton bottomInset={insets.bottom} /> : null}
              {!showSubmitOverlay && !isLoading && loadError ? (
                <View style={styles.errorWrap}>
                  <InlineCardError message={loadError} />
                </View>
              ) : null}
              {!showSubmitOverlay && !isLoading && !loadError && resolvedModel ? (
                <>
                  <CompleteVisitDesignBody
                    accessToken={accessToken}
                    adjustments={adjustments}
                    amountDue={amountDue}
                    bookingId={bookingId}
                    followUpInfo={followUpInfo}
                    inPersonPayment={inPersonPayment}
                    iosKeyboardScrollPadding={iosKeyboardScrollPadding}
                    isMembershipVisit={Boolean(resolvedModel.isMembershipVisit)}
                    lineItems={resolvedModel.lineItems}
                    merchantDisplayName={merchantDisplayName}
                    onlinePaidRowLabel={onlinePaidRowLabel}
                    paidOnline={paidOnline}
                    showCollectActions={showCollectActions}
                    showReceiptContactNotice={showReceiptContactNotice}
                    showTapToPay={showTapToPay}
                    tapToPayConnectLoading={resolvedTapToPayConnectLoading}
                    tapToPayConnectReady={resolvedTapToPayConnectReady}
                    tapToPayPrewarmConnectParams={tapToPayPrewarmConnectParams}
                    subtotal={subtotal}
                    tapToPayAmount={tapToPayAmount}
                    tipCents={tapToPayAmount > 0 ? tapToPayTipCents : visitTipCents}
                    onTipChange={setVisitTipCents}
                    savedReceiptEmail={savedReceiptEmail}
                    savedReceiptPhone={savedReceiptPhone}
                    onPressAddReceiptContact={() => setReceiptContactDialogVisible(true)}
                    onAddFee={handleAddFee}
                    onMarkPaidInPerson={handleMarkPaidInPerson}
                    onRemoveFee={handleRemoveFee}
                    isTeamMember={isMember}
                    onTapToPaySetupPress={handleTapToPaySetupPress}
                    onTapToPaySuccess={handleTapToPaySuccess}
                  />

                  {showCollectActions ? null : (
                    <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
                      <Button
                        accessibilityHint={
                          canCompleteVisit
                            ? undefined
                            : t('bookings.complete.collectRemainingBalanceHint', {
                                defaultValue:
                                  'Collect the remaining balance with Tap to Pay or Mark as paid',
                              })
                        }
                        disabled={isSubmitting}
                        fullWidth
                        iconName="checkmark-done-outline"
                        style={
                          !canCompleteVisit && !isSubmitting
                            ? styles.completeButtonBlocked
                            : undefined
                        }
                        title={t('bookings.complete.complete')}
                        variant="primary"
                        onPress={handleCompletePress}
                      />
                    </View>
                  )}
                </>
              ) : null}

              {showSubmitOverlay ? (
                <CompleteVisitSubmitOverlay
                  bottomInset={isSuccess || isSubmitError ? successFooterInset : 0}
                  errorDetail={submitError}
                  errorTitle={t('bookings.complete.couldNotComplete')}
                  includesReviewLink={resolvedModel?.showReviewInvite !== false}
                  phase={isSubmitting ? 'pending' : isSubmitError ? 'error' : 'success'}
                  successDetail={successCopy.detail}
                  successTitle={successCopy.title}
                />
              ) : null}

              {isSuccess ? (
                <View
                  style={[
                    styles.footer,
                    styles.footerOverlay,
                    { paddingBottom: Math.max(insets.bottom, 12) },
                  ]}
                >
                  <Button
                    fullWidth
                    title={t('common.done')}
                    variant="primary"
                    onPress={handleDoneAfterSuccess}
                  />
                </View>
              ) : null}
              {isSubmitError ? (
                <View
                  style={[
                    styles.footer,
                    styles.footerOverlay,
                    { paddingBottom: Math.max(insets.bottom, 12) },
                  ]}
                >
                  <Button
                    fullWidth
                    title={t('common.tryAgain')}
                    variant="primary"
                    onPress={handleDismissSubmitError}
                  />
                </View>
              ) : null}
            </View>
          </Animated.View>
          <ToastModalHost />
          {receiptContactDialogVisible ? (
            <CompleteVisitReceiptEmailDialog
              initialEmail={savedReceiptEmail || receiptEmailDraft}
              initialPhone={receiptPhoneDraft || savedReceiptPhone}
              visible={receiptContactDialogVisible}
              onClose={() => setReceiptContactDialogVisible(false)}
              onSave={handleSaveReceiptContact}
            />
          ) : null}
        </View>
      </BottomSheetOverlayProvider>
    </Modal>
  );
}

/** @deprecated Use {@link BookingCompleteVisitSheet} */
export const BookingCompleteInvoiceDesignSheet = BookingCompleteVisitSheet;
