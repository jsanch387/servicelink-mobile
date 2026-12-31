import Ionicons from '@expo/vector-icons/Ionicons';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BookingsNavigator } from '../features/bookings';
import { CustomersNavigator } from '../features/customers/navigation/CustomersNavigator';
import { HomeScreen } from '../features/home/screens/HomeScreen';
import { MoreNavigator } from '../features/more';
import { IosAppPresenceRegistration } from '../features/auth/components/IosAppPresenceRegistration';
import { TapToPayWarmupBootstrap } from '../features/tap-to-pay/components/TapToPayWarmupBootstrap';
import { AppUpdateAnnouncementsBootstrap } from '../features/appUpdates';
import { CustomerAppointmentLinkBootstrap } from '../features/bookings/customer-appointment-link/components/CustomerAppointmentLinkBootstrap';
import { NotificationsRealtimeBridge } from '../features/notifications/components/NotificationsRealtimeBridge';
import { PushTokenRegistration } from '../features/notifications/components/PushTokenRegistration';
import { PaymentsScreen } from '../features/payments/screens/PaymentsScreen';
import { ShopAddressUpdatePrompt } from '../features/bookingLink/components/ShopAddressUpdatePrompt';
import { LocationCollectionModal, useLocationPrompt } from '../features/location';
import { SERVICE_AREA_PROMPT_ENABLED } from '../features/location/constants/serviceAreaPrompt';
import { useShopAccess } from '../features/shop';
import { useTranslation } from 'react-i18next';
import { MAIN_TAB_CONFIG, ROUTES } from '../routes/routes';
import { FONT_FAMILIES, useTheme } from '../theme';
import { MainTabBar } from './MainTabBar';
import { nestedTabPressResetToRootListeners } from './nestedTabPressResetToRoot';

const Tab = createBottomTabNavigator();

/** Screens inside a tab stack where the bottom tab bar should be hidden. */
const CUSTOMERS_TAB_BAR_HIDDEN_ROUTES = new Set([ROUTES.MAINTENANCE_INVITE]);
const MORE_TAB_BAR_HIDDEN_ROUTES = new Set([
  ROUTES.SUBSCRIPTION_PLAN_FORM,
  ROUTES.SUBSCRIPTION_PLAN_OPTION,
]);

function tabBarHiddenOptions(route, hiddenRoutes, fallbackName) {
  const routeName = getFocusedRouteNameFromRoute(route) ?? fallbackName;
  return {
    tabBarStyle: hiddenRoutes.has(routeName) ? { display: 'none' } : undefined,
  };
}

const tabScreens = {
  [ROUTES.HOME]: HomeScreen,
  [ROUTES.BOOKINGS]: BookingsNavigator,
  [ROUTES.CUSTOMERS]: CustomersNavigator,
  [ROUTES.PAYMENTS]: PaymentsScreen,
  [ROUTES.MORE]: MoreNavigator,
};

export function MainTabNavigator() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { canSeeOffice, canSeeOwnerHome } = useShopAccess();
  const { promptVisible, handleSaveLocation, handleDismissPrompt } = useLocationPrompt();
  const showWhereYouServe = SERVICE_AREA_PROMPT_ENABLED && promptVisible;
  const visibleTabs = MAIN_TAB_CONFIG.filter(
    (tab) => tab.route !== ROUTES.CUSTOMERS || canSeeOffice,
  );

  return (
    <>
      <NotificationsRealtimeBridge />
      <IosAppPresenceRegistration />
      <TapToPayWarmupBootstrap />
      <PushTokenRegistration />
      <AppUpdateAnnouncementsBootstrap />
      <CustomerAppointmentLinkBootstrap />
      {canSeeOwnerHome ? (
        <LocationCollectionModal
          visible={showWhereYouServe}
          onDismiss={handleDismissPrompt}
          onSave={handleSaveLocation}
        />
      ) : null}
      {canSeeOffice ? <ShopAddressUpdatePrompt locationPromptVisible={showWhereYouServe} /> : null}
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: colors.shell },
          tabBarActiveTintColor: colors.tabBarActive,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: {
            fontFamily: FONT_FAMILIES.semibold,
            fontSize: 11,
          },
        }}
        tabBar={(props) => <MainTabBar {...props} />}
      >
        {visibleTabs.map(({ route, labelKey, icon }) => {
          const nestedRootByTab =
            route === ROUTES.BOOKINGS
              ? ROUTES.BOOKINGS_LIST
              : route === ROUTES.CUSTOMERS
                ? ROUTES.CUSTOMERS_LIST
                : route === ROUTES.MORE
                  ? ROUTES.MORE_HOME
                  : null;

          return (
            <Tab.Screen
              key={route}
              component={tabScreens[route]}
              listeners={
                nestedRootByTab
                  ? (props) =>
                      nestedTabPressResetToRootListeners(props, { rootScreen: nestedRootByTab })
                  : undefined
              }
              name={route}
              options={({ route: tabRoute }) => ({
                ...(route === ROUTES.CUSTOMERS
                  ? tabBarHiddenOptions(
                      tabRoute,
                      CUSTOMERS_TAB_BAR_HIDDEN_ROUTES,
                      ROUTES.CUSTOMERS_LIST,
                    )
                  : null),
                ...(route === ROUTES.MORE
                  ? tabBarHiddenOptions(tabRoute, MORE_TAB_BAR_HIDDEN_ROUTES, ROUTES.MORE_HOME)
                  : null),
                tabBarIcon: ({ color, focused }) => (
                  <Ionicons color={color} name={icon} size={focused ? 24 : 22} />
                ),
                tabBarLabel: t(labelKey),
              })}
            />
          );
        })}
      </Tab.Navigator>
    </>
  );
}
