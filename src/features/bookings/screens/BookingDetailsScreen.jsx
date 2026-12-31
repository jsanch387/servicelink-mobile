import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../auth';
import { AppText, Button, InlineCardError, SurfaceCard, useToast } from '../../../components/ui';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { ROUTES } from '../../../routes/routes';
import { useTheme } from '../../../theme';
import { fireLightImpactHaptic } from '../../../utils/feedbackHaptics';
import { openMapsToAddress } from '../../../utils/openMapsToAddress';
import {
  safeUserFacingMessage,
  showUserFacingErrorAlert,
} from '../../../utils/safeUserFacingMessage';
import {
  addBookingToPhoneCalendar,
  isCalendarModuleMissing,
} from '../booking-details/utils/addBookingToPhoneCalendar';
import { buildPhoneCalendarEvent } from '../booking-details/utils/buildPhoneCalendarEvent';
import { BookingActionsMovedTip } from '../booking-details/components/BookingActionsMovedTip';
import {
  BookingActionsHeaderButton,
  BookingActionsSheet,
} from '../booking-details/components/BookingActionsSheet';
import { BookingCompleteVisitSheet } from '../booking-details/components/BookingCompleteInvoiceDesignSheet';
import { BookingJobStatusSheet } from '../booking-details/components/BookingJobStatusSheet';
import { BookingMarkCompleteSheet } from '../booking-details/components/BookingMarkCompleteSheet';
import { BookingCustomerCard } from '../booking-details/components/BookingCustomerCard';
import { BookingDetailsHero } from '../booking-details/components/BookingDetailsHero';
import { BookingDetailsMetaSection } from '../booking-details/components/BookingDetailsMetaSection';
import { BookingCancelConfirmSheet } from '../booking-details/components/BookingCancelConfirmSheet';
import { BookingDepositCancelSheet } from '../booking-details/components/BookingDepositCancelSheet';
import { BookingNotesSheet } from '../booking-details/components/BookingNotesSheet';
import { BookingDetailsSkeleton } from '../booking-details/components/BookingDetailsSkeleton';
import { BookingJobsSummarySection } from '../booking-details/components/BookingJobsSummarySection';
import { BookingLocationCard } from '../booking-details/components/BookingLocationCard';
import { BookingAssigneeSection } from '../assignee/components/BookingAssigneeSection';
import { readAssignedUserId } from '../assignee/utils/readAssignedUserId';
import { canRunAssignedBooking } from '../utils/bookingListScope';
import { readSignedInPersonName } from '../assignee/utils/resolveAssigneeDetailsLabel';
import { useBookingActions } from '../booking-details/hooks/useBookingActions';
import { isAppointmentRequestExpiredError } from '../api/patchApproveAvailabilityBooking';
import { useBookingActionsMovedTip } from '../booking-details/hooks/useBookingActionsMovedTip';
import { useMarkBookingCompleteFlow } from '../booking-details/hooks/useMarkBookingCompleteFlow';
import { useBookingDetails } from '../booking-details/hooks/useBookingDetails';
import { useUpdateBookingNotes } from '../booking-details/hooks/useUpdateBookingNotes';
import { bookingRequestState } from '../booking-details/utils/bookingRequestState';
import { buildBookingDetailsModel } from '../booking-details/utils/buildBookingDetailsModel';
import { fetchAvailabilityBookingById } from '../api/fetchAvailabilityBookingById';
import {
  bookingDepositCancelOutcome,
  bookingPaidOnlineCancelCents,
  formatBookingCancelAmount,
} from '../booking-details/utils/bookingPaidOnlineCancelCents';
import { mergeAvailabilityBookingPayment } from '../booking-details/utils/mergeAvailabilityBookingPayment';
import { useShopAccess } from '../../shop';
import { useCustomerSmsAccess } from '../../sms/hooks/useCustomerSmsAccess';
import { useMembershipVisitForBooking } from '../../subscriptions/hooks/useMembershipVisitForBooking';

export function BookingDetailsScreen({ route }) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const navigation = useNavigation();
  const tabBarHeight = useBottomTabBarHeight();
  const { user, session } = useAuth();
  const toast = useToast();
  const bookingId = route?.params?.bookingId;
  const [actionsSheetOpen, setActionsSheetOpen] = useState(false);
  const [cancelConfirmSheetOpen, setCancelConfirmSheetOpen] = useState(false);
  const [depositCancelSheetOpen, setDepositCancelSheetOpen] = useState(false);
  const [cancelSheetError, setCancelSheetError] = useState(null);
  const [cancelUpdatingKind, setCancelUpdatingKind] = useState(
    /** @type {'simple' | 'keep' | 'refund' | null} */ (null),
  );
  const [cancelPaymentSnapshot, setCancelPaymentSnapshot] = useState(null);
  const [apiBookingOverlay, setApiBookingOverlay] = useState(null);
  const [jobStatusSheetOpen, setJobStatusSheetOpen] = useState(false);
  const [notesSheetOpen, setNotesSheetOpen] = useState(false);
  const [completeScrollRequestId, setCompleteScrollRequestId] = useState(0);
  const scrollRef = useRef(/** @type {ScrollView | null} */ (null));
  const detailsQuery = useBookingDetails(bookingId);
  const notesSave = useUpdateBookingNotes(bookingId, detailsQuery.booking?.business_id);
  const bookingActions = useBookingActions(bookingId);
  const {
    canAssignBookings,
    canDeleteBookings,
    canReadAllBookings,
    canRunBookings,
    canSeeOffice,
    canWriteBookings,
  } = useShopAccess();
  const smsAccess = useCustomerSmsAccess();
  const bookingForDetails = useMemo(
    () => mergeAvailabilityBookingPayment(detailsQuery.booking, apiBookingOverlay),
    [apiBookingOverlay, detailsQuery.booking],
  );
  const details = useMemo(() => buildBookingDetailsModel(bookingForDetails), [bookingForDetails]);
  const membershipVisit = useMembershipVisitForBooking({
    businessId: detailsQuery.booking?.business_id,
    bookingId,
  });
  const paymentForDisplay = useMemo(() => {
    const payment = details.payment;
    if (!payment?.visible || !membershipVisit.isMembershipVisit) return payment;
    return {
      ...payment,
      status: t('bookings.subscriptionAppointment'),
      detail: null,
      showMembershipMark: true,
      accessibilityLabel: t('bookings.subscriptionNoPayment'),
    };
  }, [details.payment, membershipVisit.isMembershipVisit, t]);
  const markCompleteFlow = useMarkBookingCompleteFlow(bookingId, {
    booking: detailsQuery.booking
      ? {
          id: detailsQuery.booking.id,
          customer_id: detailsQuery.booking.customer_id ?? null,
          customer_email: detailsQuery.booking.customer_email ?? null,
          customer_phone: detailsQuery.booking.customer_phone ?? null,
          customer_name: detailsQuery.booking.customer_name ?? null,
        }
      : null,
  });
  const statusLower = details.status.toLowerCase();
  const isCompletedStatus = statusLower === 'completed' || statusLower === 'complete';
  const isCancelledStatus = statusLower === 'cancelled' || statusLower === 'canceled';
  const isConfirmedStatus = statusLower === 'confirmed';
  const requestState = useMemo(
    () =>
      bookingRequestState({
        status: details.status,
        scheduledDate: detailsQuery.booking?.scheduled_date,
      }),
    [details.status, detailsQuery.booking?.scheduled_date],
  );
  const isAppointmentRequest = requestState.kind !== 'none';
  const canRunThisJob = canRunAssignedBooking({
    canRunBookings,
    canReadAllBookings,
    userId: user?.id,
    assignedUserId: readAssignedUserId(detailsQuery.booking),
  });
  const showJobStatusAction =
    canRunThisJob &&
    smsAccess.canUseSms &&
    !isCompletedStatus &&
    !isCancelledStatus &&
    !isAppointmentRequest;
  const bookingIsOpen = !isCancelledStatus && !isCompletedStatus;
  const showCompleteAction = canRunThisJob && bookingIsOpen && !isAppointmentRequest;
  const showRequestActions = canWriteBookings && isAppointmentRequest;
  const showActionsMenu =
    !detailsQuery.isLoading &&
    !detailsQuery.errorMessage &&
    ((bookingIsOpen && (canWriteBookings || showJobStatusAction)) || canDeleteBookings);
  const { visible: showActionsMovedTip, dismiss: dismissActionsMovedTip } =
    useBookingActionsMovedTip({ enabled: showActionsMenu });

  const handleOpenActions = useCallback(() => {
    if (showActionsMovedTip) {
      dismissActionsMovedTip();
    }
    setActionsSheetOpen(true);
  }, [dismissActionsMovedTip, showActionsMovedTip]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: showActionsMenu
        ? () => (
            <BookingActionsHeaderButton
              highlight={showActionsMovedTip}
              onPress={handleOpenActions}
            />
          )
        : undefined,
    });
  }, [handleOpenActions, navigation, showActionsMenu, showActionsMovedTip]);

  useEffect(() => {
    setCompleteScrollRequestId(0);
    setApiBookingOverlay(null);
  }, [bookingId]);

  useEffect(() => {
    if (!bookingId || !session?.access_token) {
      return undefined;
    }
    let cancelled = false;
    void fetchAvailabilityBookingById(session.access_token, bookingId).then((result) => {
      if (!cancelled && result.ok) {
        setApiBookingOverlay(result.booking);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [bookingId, detailsQuery.booking?.status, session?.access_token]);

  useEffect(() => {
    if (completeScrollRequestId === 0 || !isCompletedStatus) {
      return undefined;
    }

    const idleId = requestIdleCallback(() => {
      requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({ animated: true, y: 0 });
      });
    });
    return () => cancelIdleCallback(idleId);
  }, [completeScrollRequestId, isCompletedStatus]);

  const handleOpenMaps = useCallback(() => {
    if (!details.location.hasAddress) {
      return;
    }
    void openMapsToAddress(details.location.address, {
      noAddressMessage: t('bookings.addAddressForDirections'),
    });
  }, [details.location.address, details.location.hasAddress, t]);
  const handleOpenCustomer = useCallback(() => {
    const customerId = details.customer.id;
    if (!customerId) return;
    navigation.navigate(ROUTES.CUSTOMER_DETAILS, { customerId });
  }, [details.customer.id, navigation]);

  const notesDisplay = useMemo(() => String(details.notes ?? '').trim(), [details.notes]);
  const addingToCalendarRef = useRef(false);
  const handleAddToCalendar = useCallback(async () => {
    if (addingToCalendarRef.current) {
      return;
    }
    const event = buildPhoneCalendarEvent({
      address: details.location.hasAddress ? details.location.address : '',
      customerName: details.customer.name,
      durationMinutes: detailsQuery.booking?.duration_minutes,
      notes: notesDisplay,
      scheduledDate: detailsQuery.booking?.scheduled_date,
      serviceName: details.schedule.serviceName,
      startTime: detailsQuery.booking?.start_time,
    });
    if (!event) {
      Alert.alert(t('bookings.visitNeedsTimeTitle'), t('bookings.visitNeedsTimeBody'));
      return;
    }

    addingToCalendarRef.current = true;
    fireLightImpactHaptic();
    try {
      const result = await addBookingToPhoneCalendar(event);
      if (result?.action === 'saved') {
        toast.success(t('bookings.addedToCalendar'));
      }
    } catch (error) {
      showUserFacingErrorAlert(
        t('bookings.couldNotOpenCalendar'),
        isCalendarModuleMissing(error) ? t('bookings.updateAppThenTryAgain') : error,
        { fallback: t('bookings.tryAgainInAMoment') },
      );
    } finally {
      addingToCalendarRef.current = false;
    }
  }, [
    details.customer.name,
    details.location.address,
    details.location.hasAddress,
    details.schedule.serviceName,
    detailsQuery.booking?.duration_minutes,
    detailsQuery.booking?.scheduled_date,
    detailsQuery.booking?.start_time,
    notesDisplay,
    t,
    toast,
  ]);
  const scheduleSubtitle = useMemo(() => {
    const time = String(details.schedule.timeRange || details.schedule.time || '').trim();
    const duration = String(details.schedule.duration || '').trim();
    return [time, duration].filter(Boolean).join(' · ');
  }, [details.schedule.duration, details.schedule.time, details.schedule.timeRange]);
  const jobCount = details.formattedPrice.jobs?.length ?? 0;
  const sharedVehicleOnCard = details.hasVehicle && jobCount <= 1 ? details.vehicle : '';
  const sharedVehicleInMeta = details.hasVehicle && jobCount > 1 ? details.vehicle : '';
  const canEditBooking = canWriteBookings && !isCancelledStatus && !isCompletedStatus;

  const handleMarkCompleted = useCallback(() => {
    if (isCompletedStatus || isCancelledStatus || !bookingId) {
      return;
    }
    fireLightImpactHaptic();
    markCompleteFlow.openSheet();
  }, [bookingId, isCancelledStatus, isCompletedStatus, markCompleteFlow]);

  const handleConfirmMarkCompleted = useCallback(
    async (checkout) => {
      try {
        await markCompleteFlow.confirmComplete(checkout);
        setCompleteScrollRequestId((id) => id + 1);
      } catch (error) {
        // The complete-visit sheet shows its own error state. Swallowing this
        // made that sheet paint the success checkmark and then this alert on top.
        if (checkout) {
          throw error;
        }
        Alert.alert(
          t('bookings.couldNotMarkCompleted'),
          safeUserFacingMessage(error, { fallback: t('bookings.pleaseTryAgain') }),
        );
      }
    },
    [markCompleteFlow, t],
  );
  const handleOpenNotes = useCallback(() => {
    if (!bookingId) {
      return;
    }
    notesSave.resetSaveError();
    setNotesSheetOpen(true);
  }, [bookingId, notesSave]);
  const handleSaveNotes = useCallback(
    async (nextNotes) => {
      if (!canEditBooking) return;
      try {
        await notesSave.saveNotes(nextNotes);
        setNotesSheetOpen(false);
      } catch {
        // The sheet stays open and shows the save error.
      }
    },
    [canEditBooking, notesSave],
  );
  const handleEditBooking = useCallback(() => {
    if (isCancelledStatus || isCompletedStatus || !bookingId) {
      return;
    }
    navigation.navigate(ROUTES.EDIT_BOOKING, { bookingId });
  }, [bookingId, isCancelledStatus, isCompletedStatus, navigation]);
  const handleOpenActivity = useCallback(() => {
    if (!bookingId) return;
    navigation.navigate(ROUTES.BOOKING_ACTIVITY, { bookingId });
  }, [bookingId, navigation]);
  const handleReschedule = useCallback(() => {
    if (!isConfirmedStatus || !canWriteBookings || !bookingId) {
      return;
    }
    navigation.navigate(ROUTES.RESCHEDULE_BOOKING, { bookingId });
  }, [bookingId, canWriteBookings, isConfirmedStatus, navigation]);

  const detailsRefreshControl = useMemo(
    () => (
      <RefreshControl
        colors={[colors.accent]}
        onRefresh={() => void detailsQuery.refetch()}
        refreshing={Boolean(detailsQuery.isFetching && !detailsQuery.isLoading)}
        tintColor={colors.accent}
      />
    ),
    [colors.accent, detailsQuery],
  );

  const handleApproveBooking = useCallback(async () => {
    if (
      requestState.kind !== 'pending' ||
      !bookingId ||
      bookingActions.isApprovingBooking ||
      bookingActions.isDenyingBooking
    ) {
      return;
    }
    try {
      await bookingActions.approveBooking();
      toast.success(t('bookings.appointmentConfirmed'));
    } catch (error) {
      if (isAppointmentRequestExpiredError(error)) {
        return;
      }
      Alert.alert(
        t('bookings.couldNotApprove'),
        safeUserFacingMessage(error, { fallback: t('bookings.pleaseTryAgain') }),
      );
    }
  }, [bookingActions, bookingId, requestState.kind, t, toast]);

  const handleDenyBooking = useCallback(() => {
    if (
      requestState.kind !== 'pending' ||
      !bookingId ||
      bookingActions.isApprovingBooking ||
      bookingActions.isDenyingBooking
    ) {
      return;
    }
    Alert.alert(t('bookings.denyRequestTitle'), t('bookings.denyRequestBody'), [
      { text: t('common.keep'), style: 'cancel' },
      {
        text: t('bookings.denyRequest'),
        style: 'destructive',
        onPress: async () => {
          try {
            await bookingActions.denyBooking();
            toast.success(t('bookings.requestDenied'));
          } catch (error) {
            if (isAppointmentRequestExpiredError(error)) {
              return;
            }
            Alert.alert(
              t('bookings.couldNotDeny'),
              safeUserFacingMessage(error, { fallback: t('bookings.pleaseTryAgain') }),
            );
          }
        },
      },
    ]);
  }, [bookingActions, bookingId, requestState.kind, t, toast]);

  const cancelPayment = cancelPaymentSnapshot ?? bookingForDetails?.payment;
  const paidOnlineCancelCents = bookingPaidOnlineCancelCents(cancelPayment);
  const paidOnlineCancelAmountLabel = formatBookingCancelAmount(
    paidOnlineCancelCents,
    cancelPayment?.currency,
    i18n.language,
  );

  const closeCancelSheets = useCallback(() => {
    if (cancelUpdatingKind) return;
    setCancelConfirmSheetOpen(false);
    setDepositCancelSheetOpen(false);
    setCancelSheetError(null);
    setCancelPaymentSnapshot(null);
  }, [cancelUpdatingKind]);

  const handleCancelBooking = useCallback(async () => {
    if (!isConfirmedStatus || !canWriteBookings || !bookingId) {
      return;
    }
    setCancelSheetError(null);
    let payment = bookingForDetails?.payment ?? null;
    const loaded = await fetchAvailabilityBookingById(session?.access_token, bookingId);
    if (loaded.ok) {
      payment = loaded.booking?.payment ?? payment;
      setCancelPaymentSnapshot(payment);
      const status = String(loaded.booking?.status ?? '')
        .trim()
        .toLowerCase();
      if (status && status !== 'confirmed') {
        void detailsQuery.refetch();
        return;
      }
    } else if (loaded.httpStatus === 404) {
      void detailsQuery.refetch();
      return;
    }
    if (bookingPaidOnlineCancelCents(payment) > 0) {
      setDepositCancelSheetOpen(true);
      return;
    }
    setCancelConfirmSheetOpen(true);
  }, [
    bookingForDetails?.payment,
    bookingId,
    canWriteBookings,
    detailsQuery,
    isConfirmedStatus,
    session?.access_token,
  ]);

  const submitCancel = useCallback(
    async (depositResolution) => {
      const kind =
        depositResolution === 'keep'
          ? 'keep'
          : depositResolution === 'refund'
            ? 'refund'
            : 'simple';
      setCancelUpdatingKind(kind);
      setCancelSheetError(null);
      try {
        await bookingActions.cancelBooking(depositResolution);
        setCancelConfirmSheetOpen(false);
        setDepositCancelSheetOpen(false);
        setCancelPaymentSnapshot(null);
        const refreshed = await fetchAvailabilityBookingById(session?.access_token, bookingId);
        if (refreshed.ok) {
          setApiBookingOverlay(refreshed.booking);
        }
        toast.success(t('bookings.appointmentCanceled'));
      } catch (error) {
        const httpStatus = Number(error?.httpStatus) || 0;
        const message = safeUserFacingMessage(error, { fallback: t('bookings.pleaseTryAgain') });
        if (httpStatus === 409) {
          const loaded = await fetchAvailabilityBookingById(session?.access_token, bookingId);
          if (loaded.ok) {
            setCancelPaymentSnapshot(loaded.booking?.payment ?? null);
          }
          setCancelConfirmSheetOpen(false);
          setDepositCancelSheetOpen(true);
          setCancelSheetError(message);
          return;
        }
        setCancelSheetError(message);
      } finally {
        setCancelUpdatingKind(null);
      }
    },
    [bookingActions, bookingId, session?.access_token, t, toast],
  );

  const actionsBusy =
    bookingActions.isApprovingBooking ||
    bookingActions.isDenyingBooking ||
    bookingActions.isCancellingBooking ||
    markCompleteFlow.isConfirming ||
    bookingActions.isDeletingBooking;

  const handleDeleteBooking = useCallback(() => {
    if (!bookingId || actionsBusy) {
      return;
    }
    Alert.alert(t('bookings.deleteAppointmentTitle'), t('bookings.deleteAppointmentBody'), [
      { text: t('common.notNow'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          try {
            await bookingActions.deleteBooking();
            navigation.goBack();
          } catch (error) {
            Alert.alert(
              t('bookings.couldNotDelete'),
              safeUserFacingMessage(error, { fallback: t('bookings.pleaseTryAgain') }),
            );
          }
        },
      },
    ]);
  }, [actionsBusy, bookingActions, bookingId, navigation, t]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          backgroundColor: colors.shell,
          flex: 1,
          overflow: 'visible',
        },
        content: {
          gap: 22,
          paddingBottom: 28 + Math.max(tabBarHeight, 72),
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 16,
        },
        contentWithDock: {
          paddingBottom: 16 + Math.max(tabBarHeight, 72),
        },
        scroll: {
          flex: 1,
        },
        completeBar: {
          backgroundColor: colors.shell,
          paddingBottom: 8,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 8,
        },
        requestCopy: {
          color: colors.textMuted,
          fontSize: 15,
          fontWeight: '400',
          letterSpacing: -0.15,
          lineHeight: 21,
        },
        addToCalendar: {
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: -8,
          minHeight: 44,
          width: '100%',
        },
        addToCalendarRow: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 5,
        },
        addToCalendarLabel: {
          color: colors.textMuted,
          fontSize: 13,
          letterSpacing: -0.1,
        },
        requestActions: {
          columnGap: 10,
          flexDirection: 'row',
          width: '100%',
        },
        requestActionCell: {
          flex: 1,
          minWidth: 0,
        },
        errorWrap: {
          marginTop: 8,
        },
        errorRetry: {
          marginTop: 12,
        },
      }),
    [colors, tabBarHeight],
  );

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.root}>
      {markCompleteFlow.useCompleteVisitScreen ? (
        <BookingCompleteVisitSheet
          bookingId={bookingId}
          isLoading={markCompleteFlow.isLoadingPreview}
          loadError={markCompleteFlow.previewError}
          visitModel={markCompleteFlow.completeVisitModel}
          visible={markCompleteFlow.sheetVisible}
          onComplete={handleConfirmMarkCompleted}
          onRequestClose={markCompleteFlow.closeSheet}
        />
      ) : (
        <BookingMarkCompleteSheet
          isLoadingPreview={markCompleteFlow.isLoadingPreview}
          isSubmitting={markCompleteFlow.isConfirming}
          preview={markCompleteFlow.preview}
          previewError={markCompleteFlow.previewError}
          visible={markCompleteFlow.sheetVisible}
          onConfirm={() => void handleConfirmMarkCompleted()}
          onRequestClose={markCompleteFlow.closeSheet}
        />
      )}
      <BookingCancelConfirmSheet
        error={cancelSheetError}
        isUpdating={cancelUpdatingKind === 'simple'}
        visible={cancelConfirmSheetOpen}
        onConfirm={() => void submitCancel()}
        onRequestClose={closeCancelSheets}
      />
      <BookingDepositCancelSheet
        amountLabel={paidOnlineCancelAmountLabel}
        error={cancelSheetError}
        isUpdating={cancelUpdatingKind === 'keep' || cancelUpdatingKind === 'refund'}
        updatingKind={
          cancelUpdatingKind === 'keep' || cancelUpdatingKind === 'refund'
            ? cancelUpdatingKind
            : null
        }
        visible={depositCancelSheetOpen}
        onConfirmRefund={() => void submitCancel('refund')}
        onKeepDeposit={() => void submitCancel('keep')}
        onRequestClose={closeCancelSheets}
      />
      <BookingActionsSheet
        canDeleteBookings={canDeleteBookings}
        canWriteBookings={canWriteBookings}
        isCancelDisabled={!isConfirmedStatus}
        isCancellingBooking={bookingActions.isCancellingBooking}
        isDeletingBooking={bookingActions.isDeletingBooking}
        isEditDisabled={isCancelledStatus || isCompletedStatus}
        isRescheduleDisabled={!isConfirmedStatus}
        showCancelAction={!isAppointmentRequest}
        showJobStatusAction={showJobStatusAction}
        showRescheduleAction={!isAppointmentRequest}
        visible={actionsSheetOpen}
        onCancelBooking={handleCancelBooking}
        onDeleteBooking={handleDeleteBooking}
        onEdit={handleEditBooking}
        onJobStatusPress={() => setJobStatusSheetOpen(true)}
        onRequestClose={() => setActionsSheetOpen(false)}
        onReschedule={handleReschedule}
      />
      <BookingJobStatusSheet
        bookingId={bookingId}
        businessId={detailsQuery.booking?.business_id ?? null}
        jobStatus={detailsQuery.booking?.job_status}
        visible={jobStatusSheetOpen}
        workHandoffStatus={detailsQuery.booking?.work_handoff_status}
        onRequestClose={() => setJobStatusSheetOpen(false)}
      />
      <BookingNotesSheet
        errorMessage={notesSave.saveError}
        notes={notesDisplay}
        readOnly={!canEditBooking}
        saving={notesSave.isSaving}
        visible={notesSheetOpen}
        onRequestClose={() => {
          if (notesSave.isSaving) return;
          notesSave.resetSaveError();
          setNotesSheetOpen(false);
        }}
        onSave={(nextNotes) => {
          void handleSaveNotes(nextNotes);
        }}
      />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.content,
          (showCompleteAction || showRequestActions) && styles.contentWithDock,
        ]}
        refreshControl={detailsRefreshControl}
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        {detailsQuery.isLoading ? <BookingDetailsSkeleton /> : null}

        {detailsQuery.errorMessage ? (
          <View style={styles.errorWrap}>
            <SurfaceCard>
              <InlineCardError message={detailsQuery.errorMessage} />
              <Button
                accessibilityHint={t('bookings.attemptsLoadBooking')}
                accessibilityLabel={t('common.tryAgain')}
                fullWidth
                loading={Boolean(detailsQuery.isFetching && !detailsQuery.isLoading)}
                style={styles.errorRetry}
                title={t('common.tryAgain')}
                variant="secondary"
                onPress={() => void detailsQuery.refetch()}
              />
            </SurfaceCard>
          </View>
        ) : null}

        {!detailsQuery.isLoading && !detailsQuery.errorMessage ? (
          <>
            <BookingDetailsHero
              cancelOutcome={bookingDepositCancelOutcome(details.payment)}
              date={details.schedule.headlineDate || details.schedule.date}
              depositDue={details.payment?.variant === 'deposit_due'}
              status={details.status}
              subtitle={scheduleSubtitle}
            />

            <BookingJobsSummarySection
              formattedPrice={details.formattedPrice}
              isMembershipVisit={membershipVisit.isMembershipVisit}
              jobs={details.formattedPrice.jobs}
              payment={paymentForDisplay}
              sharedVehicle={sharedVehicleOnCard}
            />

            {details.location.hasAddress ? (
              <BookingLocationCard location={details.location} onOpenMaps={handleOpenMaps} />
            ) : null}

            <BookingCustomerCard
              customer={details.customer}
              onOpenCustomer={canSeeOffice && details.customer.id ? handleOpenCustomer : undefined}
            />

            <BookingDetailsMetaSection
              actualDuration={details.schedule.actualDuration}
              assignee={
                <BookingAssigneeSection
                  assignedUserId={readAssignedUserId(detailsQuery.booking)}
                  bookingId={bookingId}
                  bookingStatus={details.status}
                  canChangeAssignee={canAssignBookings}
                  layout="meta"
                  selfName={readSignedInPersonName(user)}
                  selfUserId={user?.id}
                />
              }
              notes={notesDisplay}
              vehicle={sharedVehicleInMeta}
              onActivityPress={handleOpenActivity}
              onNotesPress={handleOpenNotes}
            />
            <Pressable
              accessibilityHint={t('bookings.addToPhoneCalendarHint')}
              accessibilityLabel={t('bookings.addToPhoneCalendar')}
              accessibilityRole="button"
              style={styles.addToCalendar}
              onPress={() => {
                void handleAddToCalendar();
              }}
            >
              <View style={styles.addToCalendarRow}>
                <Ionicons color={colors.textMuted} name="calendar-outline" size={14} />
                <AppText style={styles.addToCalendarLabel}>
                  {t('bookings.addToPhoneCalendar')}
                </AppText>
              </View>
            </Pressable>
          </>
        ) : null}
      </ScrollView>
      {showCompleteAction && !detailsQuery.isLoading && !detailsQuery.errorMessage ? (
        <View style={styles.completeBar}>
          <Button
            accessibilityHint={t('bookings.reviewBeforeComplete')}
            accessibilityLabel={t('bookings.markComplete')}
            disabled={actionsBusy || !bookingId}
            fullWidth
            iconName="checkmark"
            loading={markCompleteFlow.isConfirming}
            title={t('bookings.markComplete')}
            onPress={handleMarkCompleted}
          />
        </View>
      ) : null}
      {showRequestActions && !detailsQuery.isLoading && !detailsQuery.errorMessage ? (
        <View style={styles.completeBar}>
          {requestState.kind === 'pending' ? (
            <View style={styles.requestActions}>
              <View style={styles.requestActionCell}>
                <Button
                  accessibilityLabel={t('bookings.deny')}
                  disabled={bookingActions.isApprovingBooking || !bookingId}
                  fullWidth
                  loading={bookingActions.isDenyingBooking}
                  title={t('bookings.deny')}
                  variant="danger"
                  onPress={handleDenyBooking}
                />
              </View>
              <View style={styles.requestActionCell}>
                <Button
                  accessibilityLabel={t('bookings.approve')}
                  disabled={bookingActions.isDenyingBooking || !bookingId}
                  fullWidth
                  loading={bookingActions.isApprovingBooking}
                  title={t('bookings.approve')}
                  onPress={() => {
                    void handleApproveBooking();
                  }}
                />
              </View>
            </View>
          ) : (
            <AppText style={styles.requestCopy}>{requestState.message}</AppText>
          )}
        </View>
      ) : null}
      {showActionsMenu && showActionsMovedTip ? (
        <BookingActionsMovedTip
          onDismiss={dismissActionsMovedTip}
          onPressActions={handleOpenActions}
        />
      ) : null}
    </SafeAreaView>
  );
}
