import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  AppText,
  Button,
  Divider,
  InlineCardError,
  NewLabel,
  SurfaceCard,
} from '../../../components/ui';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { ROUTES } from '../../../routes/routes';
import { useTheme } from '../../../theme';
import { showUserFacingErrorAlert } from '../../../utils/safeUserFacingMessage';
import { fireLightImpactHaptic } from '../../../utils/feedbackHaptics';
import { useAuth } from '../../auth';
import { isCalendarModuleMissing } from '../../bookings/booking-details/utils/addBookingToPhoneCalendar';
import { readPhoneCalendarSynced } from '../../bookings/phone-calendar/phoneCalendarSyncStorage';
import { syncJobsToPhoneCalendar } from '../../bookings/phone-calendar/syncJobsToPhoneCalendar';
import { useBookingListScope } from '../../bookings/hooks/useBookingListScope';
import { usePushNotificationPermission } from '../../notifications/hooks/usePushNotificationPermission';
import { useShopAccess } from '../../shop';
import { useCustomerSmsAccess } from '../../sms/hooks/useCustomerSmsAccess';
import { NotificationSettingsScreenSkeleton } from '../components/NotificationSettingsScreenSkeleton';

function getWhatYouGetOwner(t) {
  return [
    {
      key: 'bookings',
      title: t('notifications.bookings'),
      subtitle: t('notifications.bookingsOwnerSubtitle'),
      icon: 'calendar-outline',
    },
    {
      key: 'quotes',
      title: t('notifications.quotes'),
      subtitle: t('notifications.quotesSubtitle'),
      icon: 'document-text-outline',
    },
  ];
}

function getWhatYouGetMember(t) {
  return [
    {
      key: 'bookings',
      title: t('notifications.bookings'),
      subtitle: t('notifications.bookingsMemberSubtitle'),
      icon: 'calendar-outline',
    },
  ];
}

/** More tab — device push status, what alerts cover, and customer text history. */
export function NotificationSettingsScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const navigation = useNavigation();
  const tabBarHeight = useBottomTabBarHeight();
  const scrollBottomPad = 28 + Math.max(tabBarHeight, 72);
  const { user } = useAuth();
  const { status, loadError, isLoading, refresh, requestPermission } =
    usePushNotificationPermission();
  const { canSeeOffice, shop } = useShopAccess();
  const bookingScope = useBookingListScope(false);
  const smsAccess = useCustomerSmsAccess();
  const [isRequesting, setIsRequesting] = useState(false);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const [phoneCalendarSynced, setPhoneCalendarSynced] = useState(false);
  const [phoneCalendarSyncing, setPhoneCalendarSyncing] = useState(false);
  const phoneCalendarSyncingRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    void readPhoneCalendarSynced(user?.id).then((synced) => {
      if (!cancelled) {
        setPhoneCalendarSynced(synced);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const onSyncPhoneCalendar = useCallback(async () => {
    if (phoneCalendarSynced || phoneCalendarSyncingRef.current) {
      return;
    }
    if (!bookingScope.scopeReady) {
      return;
    }
    if (!shop?.id) {
      showUserFacingErrorAlert(
        t('notifications.phoneCalendar'),
        t('notifications.addBusinessBeforeSync'),
      );
      return;
    }

    phoneCalendarSyncingRef.current = true;
    setPhoneCalendarSyncing(true);
    fireLightImpactHaptic();
    try {
      await syncJobsToPhoneCalendar({
        userId: user?.id,
        businessId: shop.id,
        assignedUserId: bookingScope.assignedUserId,
        includeUnassigned: bookingScope.includeUnassigned,
      });
      setPhoneCalendarSynced(true);
    } catch (error) {
      if (error?.code === 'denied') {
        const buttons =
          error.canAskAgain === false
            ? [
                { text: t('common.notNow'), style: 'cancel' },
                {
                  text: t('notifications.openSettings'),
                  onPress: () => void Linking.openSettings(),
                },
              ]
            : undefined;
        showUserFacingErrorAlert(
          t('notifications.calendarAccessOff'),
          t('notifications.allowCalendarAccess'),
          { buttons },
        );
        return;
      }
      if (error?.code === 'empty') {
        showUserFacingErrorAlert(
          t('notifications.nothingToSync'),
          t('notifications.noUpcomingJobsToAdd'),
        );
        return;
      }
      if (error?.code === 'needs-time') {
        showUserFacingErrorAlert(
          t('notifications.visitsNeedTime'),
          t('notifications.addTimeBeforeSync'),
        );
        return;
      }
      showUserFacingErrorAlert(
        t('notifications.couldNotSyncJobs'),
        isCalendarModuleMissing(error) ? t('bookings.updateAppThenTryAgain') : error,
        { fallback: t('bookings.tryAgainInAMoment') },
      );
    } finally {
      phoneCalendarSyncingRef.current = false;
      setPhoneCalendarSyncing(false);
    }
  }, [
    bookingScope.assignedUserId,
    bookingScope.includeUnassigned,
    bookingScope.scopeReady,
    phoneCalendarSynced,
    shop?.id,
    t,
    user?.id,
  ]);

  const onRefresh = useCallback(async () => {
    setIsManualRefreshing(true);
    try {
      await refresh();
    } finally {
      setIsManualRefreshing(false);
    }
  }, [refresh]);

  const refreshControl = useMemo(
    () => (
      <RefreshControl
        colors={[colors.accent]}
        onRefresh={() => void onRefresh()}
        refreshing={isManualRefreshing}
        tintColor={colors.accent}
      />
    ),
    [colors.accent, isManualRefreshing, onRefresh],
  );

  const statusLabel = useMemo(() => {
    if (Platform.OS === 'web' || status === 'unavailable') {
      return t('notifications.notAvailableHere');
    }
    if (status === 'granted') {
      return t('notifications.on');
    }
    if (status === 'denied') {
      return t('notifications.off');
    }
    if (status === 'undetermined') {
      return t('notifications.notSet');
    }
    return '—';
  }, [status, t]);

  const statusIsOn = status === 'granted';

  const primaryAction = useMemo(() => {
    if (Platform.OS === 'web' || status === 'unavailable') {
      return null;
    }
    if (status === 'denied') {
      return {
        title: t('notifications.openSystemSettings'),
        hint: t('notifications.openSystemSettingsHint'),
        onPress: () => void Linking.openSettings(),
      };
    }
    if (status === 'undetermined') {
      return {
        title: t('notifications.allowNotifications'),
        hint: t('notifications.allowNotificationsHint'),
        onPress: async () => {
          setIsRequesting(true);
          try {
            await requestPermission();
          } finally {
            setIsRequesting(false);
          }
        },
      };
    }
    return null;
  }, [requestPermission, status, t]);

  const footnote = useMemo(() => {
    if (Platform.OS === 'web' || status === 'unavailable') {
      return t('notifications.pushOnlyNative');
    }
    if (status === 'denied') {
      return t('notifications.deniedFootnote');
    }
    return null;
  }, [status, t]);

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
          alignItems: 'stretch',
          paddingBottom: scrollBottomPad,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 16,
          width: '100%',
        },
        section: {
          alignSelf: 'stretch',
          marginTop: 22,
        },
        sectionFirst: {
          marginTop: 0,
        },
        sectionTitleRow: {
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginBottom: 8,
          minHeight: 24,
        },
        sectionTitle: {
          color: colors.textSecondary,
          fontSize: 15,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        card: {
          gap: 0,
          overflow: 'hidden',
        },
        notifyRow: {
          alignItems: 'flex-start',
          flexDirection: 'row',
          gap: 12,
          paddingHorizontal: 14,
          paddingVertical: 12,
        },
        notifyIcon: {
          alignItems: 'center',
          backgroundColor: colors.inputBg,
          borderColor: colors.border,
          borderRadius: 16,
          borderWidth: StyleSheet.hairlineWidth,
          height: 32,
          justifyContent: 'center',
          marginTop: 1,
          width: 32,
        },
        notifyCopy: {
          flex: 1,
          gap: 3,
          minWidth: 0,
        },
        notifyTitle: {
          color: colors.text,
          fontSize: 15,
          fontWeight: '600',
          letterSpacing: -0.2,
          lineHeight: 20,
        },
        notifySub: {
          color: colors.textMuted,
          fontSize: 12,
          fontWeight: '500',
          letterSpacing: -0.05,
          lineHeight: 16,
        },
        listDivider: {
          marginLeft: 58,
          marginVertical: 0,
        },
        linkRowPress: {
          alignSelf: 'stretch',
        },
        linkRow: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 12,
          paddingHorizontal: 14,
          paddingVertical: 12,
        },
        linkRowPressed: {
          opacity: 0.72,
        },
        linkCopy: {
          flex: 1,
          gap: 3,
          minWidth: 0,
        },
        statusRow: {
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'space-between',
          gap: 12,
          paddingHorizontal: 14,
          paddingVertical: 14,
        },
        calendarRow: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 12,
          paddingHorizontal: 14,
          paddingVertical: 14,
        },
        calendarCopy: {
          flex: 1,
          gap: 3,
          minWidth: 0,
        },
        calendarChevron: {
          alignItems: 'center',
          justifyContent: 'center',
          width: 22,
        },
        calendarSub: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '500',
          letterSpacing: -0.05,
          lineHeight: 18,
        },
        statusKey: {
          color: colors.textSecondary,
          fontSize: 15,
          fontWeight: '600',
        },
        statusValue: {
          fontSize: 15,
          fontWeight: '700',
          letterSpacing: -0.1,
        },
        statusOn: {
          color: colors.textSuccess,
        },
        statusOff: {
          color: colors.textMuted,
        },
        footnoteDivider: {
          marginHorizontal: 14,
          marginVertical: 0,
        },
        footnote: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '500',
          letterSpacing: -0.05,
          lineHeight: 19,
          paddingBottom: 12,
          paddingHorizontal: 14,
          paddingTop: 10,
        },
        actions: {
          alignSelf: 'stretch',
          gap: 10,
          marginTop: 22,
        },
        loadErrorRetry: {
          marginTop: 8,
        },
      }),
    [colors, scrollBottomPad],
  );

  const statusValueStyle = useMemo(
    () => [styles.statusValue, statusIsOn ? styles.statusOn : styles.statusOff],
    [statusIsOn, styles.statusOff, styles.statusOn, styles.statusValue],
  );

  if (isLoading) {
    return (
      <View style={styles.root}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          style={styles.scroll}
        >
          <NotificationSettingsScreenSkeleton />
        </ScrollView>
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={styles.root}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          refreshControl={refreshControl}
          showsVerticalScrollIndicator={false}
          style={styles.scroll}
        >
          <InlineCardError message={loadError} />
          <Button
            accessibilityHint={t('notifications.retryHint')}
            accessibilityLabel={t('common.tryAgain')}
            fullWidth
            loading={isManualRefreshing}
            style={styles.loadErrorRetry}
            title={t('common.tryAgain')}
            variant="secondary"
            onPress={() => void onRefresh()}
          />
        </ScrollView>
      </View>
    );
  }

  const showNativeDevice = Platform.OS !== 'web' && status !== 'unavailable';
  const showCustomerTextsSection = canSeeOffice && smsAccess.featureEnabled && smsAccess.isReady;
  const whatYouGet = canSeeOffice ? getWhatYouGetOwner(t) : getWhatYouGetMember(t);
  const customerTextsTitle = smsAccess.canUseSms
    ? t('notifications.textsSentTitle')
    : t('notifications.textUpdates');
  const customerTextsSubtitle = smsAccess.canUseSms
    ? t('notifications.textsSentSubtitle')
    : t('notifications.textUpdatesSubtitle');
  const customerTextsRoute = smsAccess.canUseSms ? ROUTES.SENT_TEXTS : ROUTES.CUSTOMER_SMS_UPSELL;
  const customerTextsHint = smsAccess.canUseSms
    ? t('notifications.textsSentHint')
    : t('notifications.learnCustomerUpdates');

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={refreshControl}
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        <View style={styles.sectionFirst}>
          <View style={styles.sectionTitleRow}>
            <AppText style={styles.sectionTitle}>{t('notifications.whatYoullGet')}</AppText>
          </View>
          <SurfaceCard padding="none" style={styles.card}>
            {whatYouGet.map((item, index) => (
              <View key={item.key}>
                {index > 0 ? <Divider style={styles.listDivider} /> : null}
                <View style={styles.notifyRow}>
                  <View style={styles.notifyIcon}>
                    <Ionicons color={colors.textSecondary} name={item.icon} size={16} />
                  </View>
                  <View style={styles.notifyCopy}>
                    <AppText style={styles.notifyTitle}>{item.title}</AppText>
                    <AppText style={styles.notifySub}>{item.subtitle}</AppText>
                  </View>
                </View>
              </View>
            ))}
          </SurfaceCard>
        </View>

        {showCustomerTextsSection ? (
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <View style={styles.sectionTitleWithBadge}>
                <AppText style={styles.sectionTitle}>
                  {t('notifications.customerNotifications')}
                </AppText>
                <NewLabel />
              </View>
            </View>
            <SurfaceCard padding="none" style={styles.card}>
              <Pressable
                accessibilityHint={customerTextsHint}
                accessibilityLabel={customerTextsTitle}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.linkRowPress,
                  pressed ? styles.linkRowPressed : null,
                ]}
                onPress={() => navigation.navigate(customerTextsRoute)}
              >
                <View style={styles.linkRow}>
                  <View style={styles.notifyIcon}>
                    <Ionicons
                      color={colors.textSecondary}
                      name="chatbubble-ellipses-outline"
                      size={16}
                    />
                  </View>
                  <View style={styles.linkCopy}>
                    <AppText style={styles.notifyTitle}>{customerTextsTitle}</AppText>
                    <AppText style={styles.notifySub}>{customerTextsSubtitle}</AppText>
                  </View>
                  <Ionicons color={colors.textMuted} name="chevron-forward" size={16} />
                </View>
              </Pressable>
            </SurfaceCard>
          </View>
        ) : null}

        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <AppText style={styles.sectionTitle}>{t('notifications.thisDevice')}</AppText>
          </View>
          <SurfaceCard padding="none" style={styles.card}>
            <View style={styles.statusRow}>
              <AppText style={styles.statusKey}>{t('notifications.pushAlerts')}</AppText>
              <AppText style={statusValueStyle}>{statusLabel}</AppText>
            </View>
            {footnote ? (
              <>
                <Divider style={styles.footnoteDivider} />
                <AppText style={styles.footnote}>{footnote}</AppText>
              </>
            ) : null}
          </SurfaceCard>
        </View>

        <View style={styles.section}>
          <SurfaceCard padding="none" style={styles.card}>
            {phoneCalendarSynced ? (
              <View
                accessibilityLabel={t('notifications.phoneCalendarSyncedA11y')}
                accessibilityRole="text"
                style={styles.calendarRow}
              >
                <View style={styles.calendarCopy}>
                  <AppText style={styles.notifyTitle}>{t('notifications.phoneCalendar')}</AppText>
                  <AppText style={styles.calendarSub}>
                    {t('notifications.phoneCalendarConnected')}
                  </AppText>
                </View>
                <View style={styles.calendarChevron}>
                  <Ionicons color={colors.textSuccess} name="checkmark" size={18} />
                </View>
              </View>
            ) : (
              <Pressable
                accessibilityHint={t('notifications.phoneCalendarSyncHint')}
                accessibilityLabel={t('notifications.phoneCalendar')}
                accessibilityRole="button"
                accessibilityState={{ disabled: phoneCalendarSyncing }}
                disabled={phoneCalendarSyncing}
                onPress={() => void onSyncPhoneCalendar()}
              >
                {({ pressed }) => (
                  <View style={[styles.calendarRow, pressed && styles.linkRowPressed]}>
                    <View style={styles.calendarCopy}>
                      <AppText style={styles.notifyTitle}>
                        {t('notifications.phoneCalendar')}
                      </AppText>
                      <AppText style={styles.calendarSub}>
                        {t('notifications.phoneCalendarSyncBody')}
                      </AppText>
                    </View>
                    <View style={styles.calendarChevron}>
                      {phoneCalendarSyncing ? (
                        <ActivityIndicator color={colors.textMuted} size="small" />
                      ) : (
                        <Ionicons color={colors.textMuted} name="chevron-forward" size={16} />
                      )}
                    </View>
                  </View>
                )}
              </Pressable>
            )}
          </SurfaceCard>
        </View>

        {showNativeDevice ? (
          <View style={styles.actions}>
            {primaryAction ? (
              <Button
                accessibilityHint={primaryAction.hint}
                accessibilityLabel={primaryAction.title}
                fullWidth
                loading={isRequesting}
                title={primaryAction.title}
                onPress={() => void primaryAction.onPress()}
              />
            ) : null}
            {status === 'granted' ? (
              <Button
                accessibilityHint={t('notifications.openSystemA11yHint')}
                accessibilityLabel={t('notifications.openSystemA11y')}
                fullWidth
                title={t('notifications.openSystemSettings')}
                variant="secondary"
                onPress={() => void Linking.openSettings()}
              />
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
