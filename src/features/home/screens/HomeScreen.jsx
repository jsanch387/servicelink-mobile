import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppShellGlow, AppText, SkeletonBox } from '../../../components/ui';
import { ROUTES } from '../../../routes/routes';
import { FREE_TIER_BOOKINGS_LIMIT, freeTierBookingsLimitCopy } from '../../bookings/constants';
import { BookingCompleteVisitSheet } from '../../bookings/booking-details/components/BookingCompleteInvoiceDesignSheet';
import { MARK_COMPLETE_SHOW_COMPLETE_VISIT_DESIGN_PREVIEW } from '../../bookings/booking-details/constants/markCompleteFeatureFlags';
import { BookingMarkCompleteSheet } from '../../bookings/booking-details/components/BookingMarkCompleteSheet';
import { useMarkBookingCompleteFlow } from '../../bookings/booking-details/hooks/useMarkBookingCompleteFlow';
import { showWebAccountFeatureAlert, useSubscription } from '../../subscription';
import { OwnerSubscriptionPaymentFailedBanner } from '../../subscription/components/OwnerSubscriptionPaymentFailedBanner';
import { useOwnerSubscriptionPaymentFailedNotice } from '../../subscription/hooks/useOwnerSubscriptionPaymentFailedNotice';
import { useCustomerSmsAccess } from '../../sms/hooks/useCustomerSmsAccess';
import { FloatingCreateMenu } from '../components/FloatingCreateMenu';
import { HomeFreeBookingsUsageCard } from '../components/HomeFreeBookingsUsageCard';
import { HomeErrorBanner } from '../components/HomeErrorBanner';
import { LinkStatsSection } from '../components/LinkStatsSection';
import { NextUpCard } from '../components/NextUpCard';
import { RestOfTodayCard } from '../components/restOfToday';
import { TodaysPotentialCard } from '../components/TodaysPotentialCard';
import { NEXT_UP_LIFECYCLE_DESIGN_PREVIEW } from '../constants/nextUpDesignFlags';
import { useHomeJobTimer } from '../hooks/useHomeJobTimer';
import { useNextUpLifecycleDesignPreview } from '../hooks/useNextUpLifecycleDesignPreview';
import { useHomeDashboard } from '../hooks/useHomeDashboard';
import { useLinkViewsAnalytics } from '../hooks/useLinkViewsAnalytics';
import { computeHomeErrorPresentation } from '../utils/homeErrorPresentation';
import {
  resolveNextUpCardActionMode,
  resolveNextUpSectionTitle,
  resolveNextUpWorkingPhase,
} from '../utils/resolveNextUpCardActions';
import { normalizeBusinessSlug } from '../utils/bookingLink';
import { appDateLocale } from '../../../i18n';
import { useTheme } from '../../../theme';
import { safeUserFacingMessage } from '../../../utils/safeUserFacingMessage';
import { SCREEN_GUTTER } from '../../../constants/layout';
import {
  getMinNativeAppVersion,
  isNativeStoreUpdateRequired,
  openNativeStoreUpdate,
  StoreUpdateBanner,
} from '../../appUpdates';
import { useNotificationUnreadCount } from '../../notifications/hooks/useNotificationUnreadCount';
import { useCreatePaymentAccess } from '../../payments/create-payment/hooks/useCreatePaymentAccess';
import { navigateToPaymentsSetup } from '../../tap-to-pay/utils/navigateToPaymentsSetup';
import { useBookingsFreeTierUsage } from '../../bookings/hooks/useBookingsFreeTierUsage';
import { bookingsFreeTierCountQueryKey } from '../../bookings/queryKeys';
import { resolveFreeTierBookingUsed } from '../../bookings/utils/resolveFreeTierBookingUsed';
import { useShopAccess } from '../../shop';

export function HomeScreen() {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { unreadCount } = useNotificationUnreadCount();
  const { hasProAccess, isOwnerProfileLoaded, ownerProfile, refetchSubscription } =
    useSubscription();
  const { canSeeOffice, canSeeOwnerHome, canManagePayments, canWriteBookings } = useShopAccess();
  const paymentFailedNotice = useOwnerSubscriptionPaymentFailedNotice({
    enabled: isOwnerProfileLoaded && canSeeOwnerHome,
    ownerProfile,
  });
  const createPaymentAccess = useCreatePaymentAccess();
  const smsAccess = useCustomerSmsAccess();
  const useNextUpLifecycle = smsAccess.canUseSms;
  const dashboard = useHomeDashboard();
  const nextBookingId = dashboard.nextBooking?.id ?? null;
  const markCompleteFlow = useMarkBookingCompleteFlow(nextBookingId, {
    booking: dashboard.nextBooking
      ? {
          id: dashboard.nextBooking.id,
          customer_id: dashboard.nextBooking.customer_id ?? null,
          customer_email: dashboard.nextBooking.customer_email ?? null,
          customer_phone: dashboard.nextBooking.customer_phone ?? null,
          customer_name: dashboard.nextBooking.customer_name ?? null,
        }
      : null,
    businessId: dashboard.business?.id ?? null,
  });
  const tabBarHeight = useBottomTabBarHeight();
  /** Extra space so content clears the custom tab bar (hook can be 0 with custom `tabBar`). */
  const scrollBottomPad = 28 + Math.max(tabBarHeight, 72);

  /** Only `business_profiles.business_slug` from Supabase — no app defaults. */
  const slug = useMemo(
    () => normalizeBusinessSlug(dashboard.business?.business_slug),
    [dashboard.business?.business_slug],
  );
  const businessDisplayName = useMemo(() => {
    const rawName = dashboard.business?.business_name?.trim();
    if (!rawName) {
      return t('home.yourBusiness');
    }
    return rawName;
  }, [dashboard.business?.business_name, t]);
  const dashboardDate = useMemo(
    () =>
      new Intl.DateTimeFormat(appDateLocale(i18n.language), {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      }).format(new Date()),
    [i18n.language],
  );

  const linkViews = useLinkViewsAnalytics(dashboard.business?.id, {
    enabled: canSeeOwnerHome && Boolean(dashboard.business?.id) && !dashboard.isPendingBusiness,
    hasProAccess,
  });

  const [refreshing, setRefreshing] = useState(false);
  const [invoiceDesignSheetVisible, setInvoiceDesignSheetVisible] = useState(false);
  const lifecycleDesignPreview = useNextUpLifecycleDesignPreview();
  const showCompleteVisitDesignPreview =
    typeof __DEV__ !== 'undefined' && __DEV__ && MARK_COMPLETE_SHOW_COMPLETE_VISIT_DESIGN_PREVIEW;
  const showLifecycleDesignPreview =
    typeof __DEV__ !== 'undefined' && __DEV__ && NEXT_UP_LIFECYCLE_DESIGN_PREVIEW;
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        dashboard.refetch(),
        linkViews.refetch(),
        refetchSubscription?.() ?? Promise.resolve(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [dashboard, linkViews, refetchSubscription]);

  const homeErrors = useMemo(
    () =>
      computeHomeErrorPresentation({
        businessError: dashboard.businessError,
        bookingsError: dashboard.bookingsError,
        todayBookingsError: dashboard.todayBookingsError,
      }),
    [dashboard.businessError, dashboard.bookingsError, dashboard.todayBookingsError],
  );

  const sectionLoading = dashboard.isPendingBusiness || dashboard.isPendingBookings;

  const nextUpActionMode = useMemo(() => {
    const booking = lifecycleDesignPreview.isActive
      ? lifecycleDesignPreview.booking
      : dashboard.nextBooking;
    if (!booking) {
      return dashboard.spotlightMode === 'in_progress' ? 'working' : 'upcoming';
    }
    const fromStatus = resolveNextUpCardActionMode(booking.job_status);
    if (fromStatus !== 'upcoming') {
      return fromStatus;
    }
    return dashboard.spotlightMode === 'in_progress' ? 'working' : 'upcoming';
  }, [
    dashboard.nextBooking,
    dashboard.spotlightMode,
    lifecycleDesignPreview.booking,
    lifecycleDesignPreview.isActive,
  ]);

  /** Show while business exists, or during first business fetch so the timeline skeleton paints with the rest of home. */
  const showTodayTimelineSection =
    Boolean(dashboard.business?.id) || (dashboard.isPendingBusiness && !dashboard.businessError);

  const storeUpdateMinimumVersion = getMinNativeAppVersion();
  const showStoreUpdateBanner = Boolean(storeUpdateMinimumVersion) && isNativeStoreUpdateRequired();

  const todayTimelineLoading = dashboard.isPendingBusiness || dashboard.isPendingTodayBookings;
  const showTodaysEarningsSkeleton =
    todayTimelineLoading && !dashboard.todayBookingsError && showTodayTimelineSection;
  const showTodaysEarnings =
    !todayTimelineLoading &&
    !dashboard.todayBookingsError &&
    dashboard.todaysEarnings.jobCount > 0 &&
    dashboard.todaysEarnings.potentialCents > 0;

  const showFreeTierBookingCount =
    canSeeOwnerHome &&
    isOwnerProfileLoaded &&
    !hasProAccess &&
    Boolean(dashboard.business?.id) &&
    !dashboard.businessError;

  const freeTierUsage = useBookingsFreeTierUsage(dashboard.business?.id, {
    enabled: showFreeTierBookingCount,
  });

  /** Prefer server `business_profiles.free_bookings_count`; fall back to head-count query. */
  const resolvedFreeBookingUsed = useMemo(
    () => resolveFreeTierBookingUsed(dashboard.business, freeTierUsage.used),
    [dashboard.business, freeTierUsage.used],
  );

  useFocusEffect(
    useCallback(() => {
      const bid = dashboard.business?.id;
      if (
        !canSeeOwnerHome ||
        !bid ||
        !isOwnerProfileLoaded ||
        hasProAccess ||
        dashboard.businessError
      ) {
        return undefined;
      }
      void queryClient.invalidateQueries({ queryKey: bookingsFreeTierCountQueryKey(bid) });
      return undefined;
    }, [
      canSeeOwnerHome,
      dashboard.business?.id,
      dashboard.businessError,
      hasProAccess,
      isOwnerProfileLoaded,
      queryClient,
    ]),
  );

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
          paddingBottom: scrollBottomPad,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 8,
        },
        sectionLabel: {
          color: colors.text,
          fontSize: 18,
          fontWeight: '700',
          letterSpacing: -0.2,
          marginTop: 30,
        },
        sectionLabelFirst: {
          marginTop: 10,
        },
        secondarySectionLabel: {
          fontSize: 15,
          fontWeight: '600',
          letterSpacing: -0.1,
          marginTop: 24,
        },
        profileRow: {
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginBottom: 12,
          marginTop: 6,
        },
        profileCopy: {
          flex: 1,
          minWidth: 0,
          paddingRight: 12,
        },
        headerDivider: {
          backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : colors.border,
          height: 1,
          marginBottom: 16,
          opacity: 0.45,
          width: '100%',
        },
        profileName: {
          color: colors.text,
          fontSize: 25,
          fontWeight: '700',
          letterSpacing: -0.7,
          lineHeight: 31,
          width: '100%',
        },
        profileNameSkeleton: {
          maxWidth: 250,
        },
        profileContext: {
          color: colors.textMuted,
          fontSize: 12,
          fontWeight: '600',
          lineHeight: 17,
          marginTop: 2,
        },
        bellButton: {
          alignItems: 'center',
          backgroundColor: colors.cardSurface,
          borderColor: colors.border,
          borderRadius: 16,
          borderWidth: 1,
          height: 40,
          justifyContent: 'center',
          transform: [{ translateY: -5 }],
          width: 40,
        },
        bellIconWrap: {
          alignItems: 'center',
          height: 24,
          justifyContent: 'center',
          position: 'relative',
          width: 24,
        },
        bellBadge: {
          borderRadius: 99,
          height: 8,
          position: 'absolute',
          right: -2,
          top: -2,
          width: 8,
        },
        storeUpdateWrap: {
          marginBottom: 12,
        },
        designPreviewRow: {
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 8,
          marginBottom: 12,
        },
        designPreviewBtn: {
          backgroundColor: colors.cardSurface,
          borderColor: colors.border,
          borderRadius: 10,
          borderWidth: 1,
          paddingHorizontal: 12,
          paddingVertical: 8,
        },
        designPreviewBtnText: {
          color: colors.textSecondary,
          fontSize: 13,
          fontWeight: '600',
          letterSpacing: -0.1,
        },
        designPreviewBtnActive: {
          backgroundColor: colors.buttonPrimaryBg,
          borderColor: colors.buttonPrimaryBg,
        },
        designPreviewBtnTextActive: {
          color: colors.buttonPrimaryText,
        },
      }),
    [colors, isDark, scrollBottomPad],
  );

  const showFreeBookingsUsage =
    showFreeTierBookingCount &&
    typeof resolvedFreeBookingUsed === 'number' &&
    !freeTierUsage.isLoading;
  const hasUnreadNotifications = unreadCount > 0;
  const notificationsA11yLabel = t('nav.notifications');

  const warnFreePlanBookingLimitIfNeeded = useCallback(() => {
    const atFreeLimit =
      isOwnerProfileLoaded &&
      !hasProAccess &&
      Boolean(dashboard.business?.id) &&
      !dashboard.businessError &&
      typeof resolvedFreeBookingUsed === 'number' &&
      resolvedFreeBookingUsed >= FREE_TIER_BOOKINGS_LIMIT;

    if (!atFreeLimit) {
      return false;
    }

    const copy = freeTierBookingsLimitCopy(FREE_TIER_BOOKINGS_LIMIT);
    showWebAccountFeatureAlert({
      title: copy.alertTitle,
      message: copy.alertMessage,
    });
    return true;
  }, [
    dashboard.business?.id,
    dashboard.businessError,
    hasProAccess,
    isOwnerProfileLoaded,
    resolvedFreeBookingUsed,
  ]);

  const handleCreateAppointment = useCallback(() => {
    if (warnFreePlanBookingLimitIfNeeded()) {
      return;
    }
    navigation.navigate(ROUTES.CREATE_APPOINTMENT);
  }, [navigation, warnFreePlanBookingLimitIfNeeded]);

  const handleCreateQuote = useCallback(() => {
    if (warnFreePlanBookingLimitIfNeeded()) {
      return;
    }
    navigation.navigate(ROUTES.CREATE_QUOTE);
  }, [navigation, warnFreePlanBookingLimitIfNeeded]);

  const handleCreatePayment = useCallback(() => {
    if (createPaymentAccess.isReady && createPaymentAccess.showUpsell) {
      navigateToPaymentsSetup(navigation);
      return;
    }
    navigation.navigate(ROUTES.CREATE_PAYMENT);
  }, [createPaymentAccess.isReady, createPaymentAccess.showUpsell, navigation]);

  const handleOpenNotifications = useCallback(() => {
    navigation.navigate(ROUTES.NOTIFICATIONS_INBOX);
  }, [navigation]);

  const handleNextUpMarkComplete = useCallback(() => {
    if (lifecycleDesignPreview.isActive) {
      lifecycleDesignPreview.openCompleteSheet();
      return;
    }
    if (!nextBookingId) {
      return;
    }
    markCompleteFlow.openSheet();
  }, [lifecycleDesignPreview, markCompleteFlow, nextBookingId]);

  const effectiveNextBooking = lifecycleDesignPreview.isActive
    ? lifecycleDesignPreview.booking
    : dashboard.nextBooking;
  const jobTimer = useHomeJobTimer({
    booking: effectiveNextBooking,
    designActive: lifecycleDesignPreview.isActive,
  });
  const effectiveNextSubtitle = lifecycleDesignPreview.isActive
    ? lifecycleDesignPreview.subtitle
    : dashboard.nextSubtitle;
  const effectiveSpotlightMode = lifecycleDesignPreview.isActive
    ? 'upcoming'
    : dashboard.spotlightMode;
  const nextUpWorkingPhase = useMemo(() => {
    if (lifecycleDesignPreview.isActive) {
      return lifecycleDesignPreview.workingPhase;
    }
    if (!dashboard.nextBooking) {
      return 'ready';
    }
    return (
      resolveNextUpWorkingPhase(
        dashboard.nextBooking.job_status,
        dashboard.nextBooking.work_handoff_status,
      ) ?? 'ready'
    );
  }, [dashboard.nextBooking, lifecycleDesignPreview.isActive, lifecycleDesignPreview.workingPhase]);

  const nextUpSectionTitle = useMemo(() => {
    void i18n.language;
    if (!useNextUpLifecycle) {
      return t('home.nextUp');
    }
    return resolveNextUpSectionTitle(nextUpActionMode, {
      finished:
        nextUpActionMode === 'working' &&
        nextUpWorkingPhase === 'ready' &&
        Boolean(effectiveNextBooking),
    });
  }, [
    effectiveNextBooking,
    i18n.language,
    nextUpActionMode,
    nextUpWorkingPhase,
    t,
    useNextUpLifecycle,
  ]);

  const nextUpMarkCompleteEnabled =
    useNextUpLifecycle &&
    (lifecycleDesignPreview.isActive
      ? lifecycleDesignPreview.workingPhase === 'ready'
      : nextUpActionMode === 'working' && Boolean(nextBookingId) && nextUpWorkingPhase === 'ready');

  const handleConfirmMarkComplete = useCallback(
    async (checkout) => {
      try {
        await markCompleteFlow.confirmComplete(checkout);
      } catch (error) {
        Alert.alert(
          t('home.couldNotMarkComplete'),
          safeUserFacingMessage(error, { fallback: t('home.pleaseTryAgain') }),
        );
      }
    },
    [markCompleteFlow, t],
  );

  return (
    <SafeAreaView edges={['top']} style={styles.root} testID="home-screen">
      {markCompleteFlow.useCompleteVisitScreen ? (
        <BookingCompleteVisitSheet
          bookingId={nextBookingId}
          isLoading={markCompleteFlow.isLoadingPreview}
          loadError={markCompleteFlow.previewError}
          visitModel={markCompleteFlow.completeVisitModel}
          visible={markCompleteFlow.sheetVisible}
          onComplete={handleConfirmMarkComplete}
          onRequestClose={markCompleteFlow.closeSheet}
        />
      ) : (
        <BookingMarkCompleteSheet
          isLoadingPreview={markCompleteFlow.isLoadingPreview}
          isSubmitting={markCompleteFlow.isConfirming}
          preview={markCompleteFlow.preview}
          previewError={markCompleteFlow.previewError}
          visible={markCompleteFlow.sheetVisible}
          onConfirm={() => void handleConfirmMarkComplete()}
          onRequestClose={markCompleteFlow.closeSheet}
        />
      )}
      {lifecycleDesignPreview.isActive ? (
        <BookingCompleteVisitSheet
          visible={lifecycleDesignPreview.completeSheetVisible}
          onRequestClose={lifecycleDesignPreview.closeCompleteSheet}
        />
      ) : null}
      {showCompleteVisitDesignPreview ? (
        <BookingCompleteVisitSheet
          visible={invoiceDesignSheetVisible}
          onRequestClose={() => setInvoiceDesignSheetVisible(false)}
        />
      ) : null}
      <AppShellGlow />
      <ScrollView
        automaticallyAdjustsScrollIndicatorInsets={false}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            colors={[colors.accent]}
            onRefresh={onRefresh}
            refreshing={refreshing}
            tintColor={colors.accent}
          />
        }
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        <View style={styles.profileRow}>
          <View style={styles.profileCopy}>
            {dashboard.isPendingBusiness ? (
              <SkeletonBox
                accessibilityLabel={t('common.loadingBusinessName')}
                accessibilityRole="progressbar"
                borderRadius={8}
                height={31}
                pulse
                style={styles.profileNameSkeleton}
                width="72%"
              />
            ) : (
              <AppText
                accessibilityRole="header"
                adjustsFontSizeToFit
                ellipsizeMode="tail"
                minimumFontScale={0.68}
                numberOfLines={1}
                style={styles.profileName}
              >
                {businessDisplayName}
              </AppText>
            )}
            <AppText numberOfLines={1} style={styles.profileContext}>
              {dashboardDate}
            </AppText>
          </View>
          <Pressable
            accessibilityHint={t('home.opensNotifications')}
            accessibilityLabel={notificationsA11yLabel}
            accessibilityRole="button"
            style={styles.bellButton}
            onPress={handleOpenNotifications}
          >
            <View style={styles.bellIconWrap}>
              <Ionicons color={colors.textMuted} name="notifications-outline" size={22} />
              {hasUnreadNotifications ? (
                <View style={[styles.bellBadge, { backgroundColor: colors.notificationBellDot }]} />
              ) : null}
            </View>
          </Pressable>
        </View>
        <View style={styles.headerDivider} />
        {showStoreUpdateBanner ? (
          <View style={styles.storeUpdateWrap}>
            <StoreUpdateBanner
              minimumVersion={storeUpdateMinimumVersion}
              onPressUpdate={openNativeStoreUpdate}
            />
          </View>
        ) : null}
        {canSeeOwnerHome && paymentFailedNotice.visible ? (
          <View style={styles.storeUpdateWrap}>
            <OwnerSubscriptionPaymentFailedBanner onDismiss={paymentFailedNotice.dismiss} />
          </View>
        ) : null}
        {showLifecycleDesignPreview || showCompleteVisitDesignPreview ? (
          <View style={styles.designPreviewRow}>
            {showLifecycleDesignPreview ? (
              <>
                <Pressable
                  accessibilityHint="Shows a sample visit so you can slide to start and watch the job timer"
                  accessibilityLabel="Preview job timer"
                  accessibilityRole="button"
                  style={[
                    styles.designPreviewBtn,
                    lifecycleDesignPreview.isActive && styles.designPreviewBtnActive,
                  ]}
                  onPress={() => {
                    if (lifecycleDesignPreview.isActive) {
                      lifecycleDesignPreview.stop();
                      return;
                    }
                    lifecycleDesignPreview.start();
                  }}
                >
                  <AppText
                    style={[
                      styles.designPreviewBtnText,
                      lifecycleDesignPreview.isActive && styles.designPreviewBtnTextActive,
                    ]}
                  >
                    {lifecycleDesignPreview.isActive ? 'Exit job preview' : 'Preview job timer'}
                  </AppText>
                </Pressable>
                {lifecycleDesignPreview.isActive ? (
                  <Pressable
                    accessibilityHint="Restarts the mock job flow from On my way"
                    accessibilityLabel="Reset job preview"
                    accessibilityRole="button"
                    style={styles.designPreviewBtn}
                    onPress={lifecycleDesignPreview.reset}
                  >
                    <AppText style={styles.designPreviewBtnText}>Reset flow</AppText>
                  </Pressable>
                ) : null}
              </>
            ) : null}
            {showCompleteVisitDesignPreview ? (
              <Pressable
                accessibilityHint="Opens a design preview of the complete visit and invoice sheet"
                accessibilityLabel="Preview complete invoice modal"
                accessibilityRole="button"
                style={styles.designPreviewBtn}
                onPress={() => setInvoiceDesignSheetVisible(true)}
              >
                <AppText style={styles.designPreviewBtnText}>Preview complete + invoice</AppText>
              </Pressable>
            ) : null}
          </View>
        ) : null}
        {canSeeOwnerHome && showFreeBookingsUsage ? (
          <HomeFreeBookingsUsageCard
            limit={FREE_TIER_BOOKINGS_LIMIT}
            used={resolvedFreeBookingUsed}
          />
        ) : null}
        {homeErrors.bannerError ? <HomeErrorBanner message={homeErrors.bannerError} /> : null}
        <AppText style={[styles.sectionLabel, styles.sectionLabelFirst]}>
          {nextUpSectionTitle}
        </AppText>
        <NextUpCard
          elapsedAccessibilityLabel={jobTimer.elapsedAccessibilityLabel}
          elapsedDone={jobTimer.elapsedDone}
          elapsedLabel={jobTimer.elapsedLabel}
          actionHandlers={
            lifecycleDesignPreview.isActive ? lifecycleDesignPreview.actionHandlers : null
          }
          bookingsError={lifecycleDesignPreview.isActive ? null : homeErrors.nextUpBookingsError}
          businessError={lifecycleDesignPreview.isActive ? null : homeErrors.nextUpBusinessError}
          businessId={dashboard.business?.id ?? null}
          businessName={dashboard.business?.business_name?.trim() || null}
          isLoading={lifecycleDesignPreview.isActive ? false : sectionLoading}
          markCompleteLoading={
            lifecycleDesignPreview.isActive ? false : markCompleteFlow.isConfirming
          }
          nextBooking={effectiveNextBooking}
          onMarkComplete={nextUpMarkCompleteEnabled ? handleNextUpMarkComplete : undefined}
          onNotifyWorkFinished={
            useNextUpLifecycle && lifecycleDesignPreview.isActive
              ? lifecycleDesignPreview.requestWorkFinishedNotify
              : undefined
          }
          onSkipWorkNotify={
            useNextUpLifecycle && lifecycleDesignPreview.isActive
              ? lifecycleDesignPreview.skipWorkNotify
              : undefined
          }
          spotlightMode={effectiveSpotlightMode}
          subtitle={effectiveNextSubtitle}
          useLifecycleActions={useNextUpLifecycle}
          workingPhase={nextUpWorkingPhase}
        />

        {canSeeOwnerHome && (showTodaysEarnings || showTodaysEarningsSkeleton) ? (
          <>
            <AppText style={[styles.sectionLabel, styles.secondarySectionLabel]}>
              {t('home.todaysEarnings')}
            </AppText>
            <TodaysPotentialCard
              collectedCents={dashboard.todaysEarnings.collectedCents}
              isLoading={showTodaysEarningsSkeleton}
              potentialCents={dashboard.todaysEarnings.potentialCents}
            />
          </>
        ) : null}

        {showTodayTimelineSection ? (
          <>
            <AppText style={[styles.sectionLabel, styles.secondarySectionLabel]}>
              {t('home.todaysTimeline')}
            </AppText>
            <RestOfTodayCard
              error={homeErrors.restOfTodayError}
              isLoading={todayTimelineLoading}
              items={dashboard.todayTimelineItems}
            />
          </>
        ) : null}

        {canSeeOwnerHome ? (
          <>
            <AppText style={[styles.sectionLabel, styles.secondarySectionLabel]}>
              {t('home.linkVisits')}
            </AppText>
            <LinkStatsSection
              businessError={homeErrors.linkBusinessError}
              hasProAccess={hasProAccess}
              isLoading={dashboard.isPendingBusiness}
              isPendingViews={linkViews.isPendingViews}
              lastViewedAt={linkViews.lastViewedAt}
              linkSectionDegraded={homeErrors.linkSectionDegraded}
              effectivePeriod={linkViews.effectivePeriod}
              onPeriodChange={linkViews.onPeriodChange}
              period={linkViews.period}
              slug={slug}
              views={linkViews.views}
              viewsError={linkViews.viewsError}
            />
          </>
        ) : null}
      </ScrollView>
      {canWriteBookings ? (
        <FloatingCreateMenu
          bottom={30}
          /* Free users still see this row; tap opens Payments (subscribe / Connect). */
          showCreatePayment={canManagePayments && createPaymentAccess.featureEnabled}
          showCreateQuote={canSeeOffice}
          onCreateAppointment={handleCreateAppointment}
          onCreatePayment={handleCreatePayment}
          onCreateQuote={handleCreateQuote}
        />
      ) : null}
    </SafeAreaView>
  );
}
