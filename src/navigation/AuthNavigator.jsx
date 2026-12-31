import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { PhoneCalendarSyncBootstrap } from '../features/bookings/phone-calendar/PhoneCalendarSyncBootstrap';
import { PushNotificationsBootstrap } from '../features/notifications/components/PushNotificationsBootstrap';
import { EasOverTheAirUpdateBootstrap } from '../features/appUpdates';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Animated, StyleSheet, View } from 'react-native';
import { AppFontLoadingShell } from '../components/ui';
import { useAuth } from '../features/auth';
import { ForgotPasswordScreen } from '../features/auth/screens/ForgotPasswordScreen';
import { LoginEmailCodeScreen } from '../features/auth/screens/LoginEmailCodeScreen';
import { LoginScreen } from '../features/auth/screens/LoginScreen';
// App Store 3.1.1: registration routes disabled — companion app is sign-in only.
// import { SignUpScreen } from '../features/auth/screens/SignUpScreen';
// import { CheckYourEmailScreen } from '../features/auth/screens/CheckYourEmailScreen';
import { OnboardingScreen, useOnboardingGate } from '../features/onboarding';
import { OnboardingPreviewScreen } from '../features/onboarding/screens/OnboardingPreviewScreen';
import { OnboardingV3Screen } from '../features/onboarding/screens/OnboardingV3Screen';
import { RemovedFromTeamScreen } from '../features/team';
import { PENDING_NAVIGATE_TO_BOOKING_LINK_KEY } from '../features/onboarding/constants/postOnboardingNavigation';
import { consumePendingPushNavigation } from '../features/notifications/constants/pendingPushNavigation';
import { attemptPushNavigation } from '../features/notifications/utils/attemptPushNavigation';
import { CreateAppointmentScreen } from '../features/bookings';
import { EditBookingScreen } from '../features/bookings/screens/EditBookingScreen';
import { RescheduleBookingScreen } from '../features/bookings/screens/RescheduleBookingScreen';
import { NotificationsInboxScreen } from '../features/notifications/screens/NotificationsInboxScreen';
import { CreatePaymentScreen } from '../features/payments';
import { CreateInvoicePreviewScreen, CreateInvoiceScreen } from '../features/invoicing';
import { CreateQuoteScreen } from '../features/quotes/screens/CreateQuoteScreen';
import { AssistantChatScreen } from '../features/assistant';
import { useSubscription } from '../features/subscription';
import { MainTabNavigator } from './MainTabNavigator';
import { ROUTES } from '../routes/routes';
import { useTheme } from '../theme';
import { navigationRef } from './navigationRef';
import { nativeStackScreenOptions } from './nativeStackScreenOptions';
import { trackScreenView } from '../lib/analyticsNavigation';
import { PostHogProviderIfConfigured } from '../lib/posthog';

const Stack = createNativeStackNavigator();

function MainAppSubscriptionBootScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  return (
    <AppFontLoadingShell
      accessibilityLabel={t('auth.loadingSubscription')}
      bottomSlot={
        <ActivityIndicator
          accessibilityLabel={t('auth.loadingSubscription')}
          color={colors.accent}
          size="small"
          testID="subscription-boot"
        />
      }
    />
  );
}

export function AuthNavigator() {
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();
  const { session, isReady, user } = useAuth();
  const {
    needsOnboarding,
    usesNewOnboarding,
    needsRemovedFromTeam,
    isGateReady,
    postActivationHandoff,
    endPostActivationHandoff,
  } = useOnboardingGate();
  const { isLoading } = useSubscription();

  const mainAppSubscriptionBooting =
    Boolean(session && !needsOnboarding && !needsRemovedFromTeam && user?.id) && isLoading;

  const mainTabsInteractive =
    Boolean(session && user?.id) &&
    !needsOnboarding &&
    !needsRemovedFromTeam &&
    !mainAppSubscriptionBooting;

  const handoffOverlayOpacity = useRef(new Animated.Value(1)).current;
  const handoffDismissStartedRef = useRef(false);
  const routeNameRef = useRef(null);

  /** After step 5 activation: stay covered until tabs are ready so subscription boot / logo doesn’t flash, then fade out. */
  useEffect(() => {
    if (!session || !postActivationHandoff) {
      handoffDismissStartedRef.current = false;
      handoffOverlayOpacity.setValue(1);
      return undefined;
    }
    if (needsOnboarding || needsRemovedFromTeam) {
      return undefined;
    }

    let cancelled = false;
    let settleTimerId;
    let failsafeTimerId;

    const dismissWithFade = () => {
      if (cancelled || handoffDismissStartedRef.current) {
        return;
      }
      handoffDismissStartedRef.current = true;
      Animated.timing(handoffOverlayOpacity, {
        toValue: 0,
        duration: 340,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished || cancelled) {
          handoffDismissStartedRef.current = false;
          return;
        }
        endPostActivationHandoff();
        handoffOverlayOpacity.setValue(1);
        handoffDismissStartedRef.current = false;
      });
    };

    const scheduleDismiss = (delayMs) => {
      return setTimeout(() => {
        if (!cancelled) {
          dismissWithFade();
        }
      }, delayMs);
    };

    if (mainTabsInteractive) {
      // Pending booking-link nav retries at 120 / 450 / 900 ms — stay covered through the 450 ms pass.
      settleTimerId = scheduleDismiss(520);
    } else {
      failsafeTimerId = setTimeout(() => {
        if (!cancelled) {
          dismissWithFade();
        }
      }, 12_000);
    }

    return () => {
      cancelled = true;
      if (settleTimerId) {
        clearTimeout(settleTimerId);
      }
      if (failsafeTimerId) {
        clearTimeout(failsafeTimerId);
      }
    };
  }, [
    session,
    postActivationHandoff,
    needsOnboarding,
    needsRemovedFromTeam,
    mainTabsInteractive,
    endPostActivationHandoff,
    handoffOverlayOpacity,
  ]);

  /** Post–step 5 / cold-start push: consume deferred navigation once main tabs are interactive. */
  const pendingBookingLinkNavBusyRef = useRef(false);
  const pendingPushNavBusyRef = useRef(false);
  useEffect(() => {
    if (!mainTabsInteractive) {
      return undefined;
    }
    let cancelled = false;

    const tryConsumePendingPushNav = async () => {
      if (cancelled || pendingPushNavBusyRef.current) {
        return;
      }
      try {
        const data = await consumePendingPushNavigation();
        if (cancelled || !data) {
          return;
        }
        pendingPushNavBusyRef.current = true;
        try {
          attemptPushNavigation(data, { canNavigateMain: true });
        } finally {
          pendingPushNavBusyRef.current = false;
        }
      } catch {
        pendingPushNavBusyRef.current = false;
      }
    };

    const tryConsumePendingBookingLinkNav = async () => {
      if (cancelled || pendingBookingLinkNavBusyRef.current) {
        return;
      }
      try {
        const v = await AsyncStorage.getItem(PENDING_NAVIGATE_TO_BOOKING_LINK_KEY);
        if (cancelled || v !== '1') {
          return;
        }
        if (!navigationRef.isReady()) {
          return;
        }
        pendingBookingLinkNavBusyRef.current = true;
        try {
          navigationRef.navigate(ROUTES.MAIN_APP, {
            screen: ROUTES.MORE,
            params: { screen: ROUTES.BOOKING_LINK },
          });
          await AsyncStorage.removeItem(PENDING_NAVIGATE_TO_BOOKING_LINK_KEY);
        } finally {
          pendingBookingLinkNavBusyRef.current = false;
        }
      } catch {
        pendingBookingLinkNavBusyRef.current = false;
      }
    };

    void tryConsumePendingPushNav();
    void tryConsumePendingBookingLinkNav();
    const t1 = setTimeout(() => {
      void tryConsumePendingPushNav();
      void tryConsumePendingBookingLinkNav();
    }, 120);
    const t2 = setTimeout(() => {
      void tryConsumePendingPushNav();
      void tryConsumePendingBookingLinkNav();
    }, 450);
    const t3 = setTimeout(() => {
      void tryConsumePendingPushNav();
      void tryConsumePendingBookingLinkNav();
    }, 900);
    return () => {
      cancelled = true;
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [mainTabsInteractive]);

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.shell,
      card: colors.shell,
      border: colors.border,
      primary: colors.accent,
      text: colors.text,
      notification: colors.accent,
    },
  };

  const boot = !isReady || (session && !isGateReady);

  useEffect(() => {
    if (boot) {
      return;
    }
    void SplashScreen.hideAsync();
  }, [boot]);

  const stackKey = session
    ? needsRemovedFromTeam
      ? 'removed-from-team'
      : needsOnboarding
        ? 'onboarding'
        : mainAppSubscriptionBooting
          ? 'main-subscription-boot'
          : 'main'
    : 'auth';

  if (boot) {
    return (
      <AppFontLoadingShell
        accessibilityLabel={t('common.loading')}
        animateEntrance
        testID="auth-boot"
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.shell }}>
      <NavigationContainer
        ref={navigationRef}
        theme={navTheme}
        onReady={() => {
          const state = navigationRef.getRootState();
          const currentRouteName = navigationRef.getCurrentRoute()?.name ?? null;
          routeNameRef.current = currentRouteName;
          trackScreenView({
            screenName: currentRouteName,
            navigationState: state,
          });
        }}
        onStateChange={() => {
          const previousRouteName = routeNameRef.current;
          const state = navigationRef.getRootState();
          const currentRouteName = navigationRef.getCurrentRoute()?.name ?? null;
          if (currentRouteName && currentRouteName !== previousRouteName) {
            trackScreenView({
              screenName: currentRouteName,
              previousScreenName: previousRouteName,
              navigationState: state,
            });
          }
          routeNameRef.current = currentRouteName;
        }}
      >
        <EasOverTheAirUpdateBootstrap />
        <PushNotificationsBootstrap />
        <PhoneCalendarSyncBootstrap />
        <PostHogProviderIfConfigured>
          <Stack.Navigator
            key={stackKey}
            screenOptions={{
              ...nativeStackScreenOptions({
                animation: stackKey === 'auth' ? 'fade' : 'slide_from_right',
                colors,
              }),
              headerShown: false,
            }}
          >
            {session && needsRemovedFromTeam ? (
              <Stack.Screen
                component={RemovedFromTeamScreen}
                name={ROUTES.REMOVED_FROM_TEAM}
                options={{ gestureEnabled: false }}
              />
            ) : null}
            {session && needsOnboarding ? (
              <Stack.Screen
                component={usesNewOnboarding ? OnboardingV3Screen : OnboardingScreen}
                name={ROUTES.ONBOARDING}
                options={{ gestureEnabled: false }}
              />
            ) : null}
            {session && !needsOnboarding && !needsRemovedFromTeam && mainAppSubscriptionBooting ? (
              <Stack.Screen
                component={MainAppSubscriptionBootScreen}
                name="MainAppSubscriptionBoot"
              />
            ) : null}
            {session && !needsOnboarding && !needsRemovedFromTeam && !mainAppSubscriptionBooting ? (
              <>
                <Stack.Screen
                  component={MainTabNavigator}
                  name={ROUTES.MAIN_APP}
                  options={{ headerTransparent: true }}
                />
                <Stack.Screen
                  component={AssistantChatScreen}
                  name={ROUTES.ASSISTANT_CHAT}
                  options={{
                    headerShown: true,
                    title: '',
                    headerBackButtonDisplayMode: 'minimal',
                    headerBackTitleVisible: false,
                    headerShadowVisible: false,
                    headerStyle: { backgroundColor: colors.shell },
                  }}
                />
                <Stack.Screen
                  component={NotificationsInboxScreen}
                  name={ROUTES.NOTIFICATIONS_INBOX}
                  options={{
                    headerShown: true,
                    title: t('nav.notifications'),
                    headerBackButtonDisplayMode: 'minimal',
                    headerBackTitleVisible: false,
                  }}
                />
                <Stack.Screen
                  component={CreateAppointmentScreen}
                  name={ROUTES.CREATE_APPOINTMENT}
                  options={{
                    headerShown: true,
                    title: t('nav.newAppointment'),
                    headerBackButtonDisplayMode: 'minimal',
                    headerBackTitleVisible: false,
                  }}
                />
                <Stack.Screen
                  component={EditBookingScreen}
                  name={ROUTES.EDIT_BOOKING}
                  options={{
                    headerShown: true,
                    title: t('nav.editAppointment'),
                    headerBackButtonDisplayMode: 'minimal',
                    headerBackTitleVisible: false,
                  }}
                />
                <Stack.Screen
                  component={RescheduleBookingScreen}
                  name={ROUTES.RESCHEDULE_BOOKING}
                  options={{
                    headerShown: true,
                    title: t('nav.reschedule'),
                    headerBackButtonDisplayMode: 'minimal',
                    headerBackTitleVisible: false,
                  }}
                />
                <Stack.Screen
                  component={CreatePaymentScreen}
                  name={ROUTES.CREATE_PAYMENT}
                  options={{
                    headerShown: true,
                    title: t('nav.newPayment'),
                    headerBackButtonDisplayMode: 'minimal',
                    headerBackTitleVisible: false,
                  }}
                />
                <Stack.Screen
                  component={CreateQuoteScreen}
                  name={ROUTES.CREATE_QUOTE}
                  options={{
                    headerShown: true,
                    headerBackButtonDisplayMode: 'minimal',
                    headerBackTitleVisible: false,
                  }}
                />
                <Stack.Screen
                  component={CreateInvoiceScreen}
                  name={ROUTES.CREATE_INVOICE}
                  options={{
                    headerShown: true,
                    title: t('nav.newInvoice'),
                    headerBackButtonDisplayMode: 'minimal',
                    headerBackTitleVisible: false,
                  }}
                />
                <Stack.Screen
                  component={OnboardingPreviewScreen}
                  name={ROUTES.ONBOARDING_PREVIEW}
                  options={{ animation: 'slide_from_bottom', gestureEnabled: true }}
                />
                <Stack.Screen
                  component={CreateInvoicePreviewScreen}
                  name={ROUTES.CREATE_INVOICE_PREVIEW}
                  options={{
                    headerShown: true,
                    title: t('nav.invoice'),
                    headerBackButtonDisplayMode: 'minimal',
                    headerBackTitleVisible: false,
                  }}
                />
              </>
            ) : null}
            {!session ? (
              <>
                <Stack.Screen component={LoginScreen} name={ROUTES.LOGIN} />
                <Stack.Screen component={LoginEmailCodeScreen} name={ROUTES.LOGIN_EMAIL_CODE} />
                {/* <Stack.Screen component={SignUpScreen} name={ROUTES.SIGN_UP} /> */}
                {/* <Stack.Screen component={CheckYourEmailScreen} name={ROUTES.CHECK_YOUR_EMAIL} /> */}
                <Stack.Screen component={ForgotPasswordScreen} name={ROUTES.FORGOT_PASSWORD} />
              </>
            ) : null}
          </Stack.Navigator>
        </PostHogProviderIfConfigured>
      </NavigationContainer>
      {session && postActivationHandoff ? (
        <Animated.View
          accessibilityLabel={t('auth.finishingSetup')}
          pointerEvents="auto"
          style={[
            StyleSheet.absoluteFillObject,
            {
              alignItems: 'center',
              backgroundColor: colors.shell,
              elevation: 32,
              justifyContent: 'center',
              zIndex: 9999,
              opacity: handoffOverlayOpacity,
            },
          ]}
        >
          <ActivityIndicator
            accessibilityLabel={t('common.loading')}
            color={colors.accent}
            size="large"
          />
        </Animated.View>
      ) : null}
    </View>
  );
}
