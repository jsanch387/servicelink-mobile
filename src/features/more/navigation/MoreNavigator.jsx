import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { nativeStackScreenOptions } from '../../../navigation/nativeStackScreenOptions';
import { ROUTES } from '../../../routes/routes';
import { useTheme } from '../../../theme';
import { AvailabilityScreen } from '../../availability/screens/AvailabilityScreen';
import { BookingLinkScreen } from '../../bookingLink/screens/BookingLinkScreen';
import { PaymentsScreen } from '../../payments/screens/PaymentsScreen';
import { QrCodeScreen } from '../../qrCode';
import { QuoteDetailScreen } from '../../quotes/screens/QuoteDetailScreen';
import { QuotesScreen } from '../../quotes/screens/QuotesScreen';
import { CustomerDetailsScreen } from '../../customers/screens/CustomerDetailsScreen';
import { MaintenanceDetailScreen } from '../../maintenance/screens/MaintenanceDetailScreen';
import { MaintenanceScreen } from '../../maintenance/screens/MaintenanceScreen';
import {
  SubscriptionDetailScreen,
  SubscriptionPlanDetailScreen,
  SubscriptionPlanFormScreen,
  SubscriptionPlanOptionScreen,
  SubscriptionPlanSubscribersScreen,
  SubscriptionsScreen,
} from '../../subscriptions';
import { ServicesScreen } from '../../services';
import { AddServiceScreen } from '../../services/screens/AddServiceScreen';
import { ServiceEditScreen } from '../../services/screens/ServiceEditScreen';
import { AccountSettingsScreen } from '../screens/AccountSettingsScreen';
import { MoreScreen } from '../screens/MoreScreen';
import { SupportScreen } from '../../contact';
import { HelpScreen } from '../../help';
import { CONTACT_US_SCREEN_TITLE, HELP_SCREEN_TITLE } from '../../help/constants/helpCopy';
import { LegalScreen } from '../screens/LegalScreen';
import { NotificationSettingsScreen } from '../screens/NotificationSettingsScreen';
import { SentTextsScreen } from '../../sms/screens/SentTextsScreen';
import { CustomerSmsUpsellScreen } from '../../sms/screens/CustomerSmsUpsellScreen';
import {
  MarketingCampaignsProvider,
  MarketingScreen,
  PromoCodeDetailScreen,
  SaleDetailScreen,
} from '../../marketing';
import { AssistantActionScreen, AssistantScreen } from '../../assistant';
import { canSeeAssistant } from '../../assistant/constants/assistantFeatureFlags';
import { useAuth } from '../../auth';
import { ReviewsScreen } from '../../reviews';
import { ExpensesScreen } from '../../expenses';
import { InvoiceDetailScreen, InvoicesScreen } from '../../invoicing';
import { TeamMemberDetailsScreen, TeamMembersProvider, TeamScreen } from '../../team';
import { TEAM_MEMBER_ROLE_LABEL } from '../../team/constants/teamMembersCopy';

const Stack = createNativeStackNavigator();

export function MoreNavigator() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const showAssistant = canSeeAssistant(user?.email);

  return (
    <MarketingCampaignsProvider>
      <TeamMembersProvider>
        <Stack.Navigator screenOptions={nativeStackScreenOptions({ colors })}>
          <Stack.Screen
            component={MoreScreen}
            name={ROUTES.MORE_HOME}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            component={AccountSettingsScreen}
            name={ROUTES.ACCOUNT_SETTINGS}
            options={{
              title: 'Account',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={NotificationSettingsScreen}
            name={ROUTES.NOTIFICATIONS}
            options={{
              title: 'Notification settings',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={SentTextsScreen}
            name={ROUTES.SENT_TEXTS}
            options={{
              title: 'Messages sent',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={CustomerSmsUpsellScreen}
            name={ROUTES.CUSTOMER_SMS_UPSELL}
            options={{
              title: 'Customer notifications',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={HelpScreen}
            name={ROUTES.HELP}
            options={{
              title: HELP_SCREEN_TITLE,
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={SupportScreen}
            name={ROUTES.SUPPORT}
            options={{
              title: CONTACT_US_SCREEN_TITLE,
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={LegalScreen}
            name={ROUTES.LEGAL}
            options={{
              title: 'Privacy & terms',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={ServicesScreen}
            name={ROUTES.SERVICES_LIST}
            options={{
              title: 'Services',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={AddServiceScreen}
            name={ROUTES.SERVICES_CREATE}
            options={{
              title: 'New service',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={ServiceEditScreen}
            name={ROUTES.SERVICES_EDIT}
            options={{
              title: 'Edit service',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={AvailabilityScreen}
            name={ROUTES.AVAILABILITY}
            options={{
              title: 'Availability',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={QuotesScreen}
            name={ROUTES.QUOTES}
            options={{
              title: 'Quotes',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={ReviewsScreen}
            name={ROUTES.REVIEWS}
            options={{
              title: 'Reviews',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          {showAssistant ? (
            <Stack.Screen
              component={AssistantScreen}
              name={ROUTES.ASSISTANT}
              options={{
                title: 'Assistant',
                headerBackButtonDisplayMode: 'minimal',
                headerBackTitleVisible: false,
              }}
            />
          ) : null}
          {showAssistant ? (
            <Stack.Screen
              component={AssistantActionScreen}
              name={ROUTES.ASSISTANT_ACTION}
              options={{
                title: '',
                headerBackButtonDisplayMode: 'minimal',
                headerBackTitleVisible: false,
              }}
            />
          ) : null}
          <Stack.Screen
            component={TeamScreen}
            name={ROUTES.TEAM}
            options={{
              title: 'Team',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={TeamMemberDetailsScreen}
            name={ROUTES.TEAM_MEMBER_DETAILS}
            options={{
              title: TEAM_MEMBER_ROLE_LABEL,
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={MaintenanceScreen}
            name={ROUTES.MAINTENANCE}
            options={{
              title: 'Maintenance details',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={MaintenanceDetailScreen}
            name={ROUTES.MAINTENANCE_DETAIL}
            options={{
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={SubscriptionsScreen}
            name={ROUTES.SUBSCRIPTIONS}
            options={{
              title: 'Subscriptions',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={SubscriptionDetailScreen}
            name={ROUTES.SUBSCRIPTION_DETAIL}
            options={{
              title: 'Subscriber',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={SubscriptionPlanDetailScreen}
            name={ROUTES.SUBSCRIPTION_PLAN_DETAIL}
            options={{
              title: 'Subscription details',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={SubscriptionPlanFormScreen}
            name={ROUTES.SUBSCRIPTION_PLAN_FORM}
            options={{
              title: 'New subscription',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={SubscriptionPlanOptionScreen}
            name={ROUTES.SUBSCRIPTION_PLAN_OPTION}
            options={{
              title: 'New option',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={SubscriptionPlanSubscribersScreen}
            name={ROUTES.SUBSCRIPTION_PLAN_SUBSCRIBERS}
            options={{
              title: 'Subscribers',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={CustomerDetailsScreen}
            name={ROUTES.CUSTOMER_DETAILS}
            options={{
              title: 'Customer details',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={QuoteDetailScreen}
            name={ROUTES.QUOTE_DETAIL}
            options={{
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={BookingLinkScreen}
            name={ROUTES.BOOKING_LINK}
            options={{
              title: 'Booking page',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={QrCodeScreen}
            name={ROUTES.QR_CODE}
            options={{
              title: 'QR code',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={MarketingScreen}
            name={ROUTES.MARKETING}
            options={{
              title: 'Marketing',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={PromoCodeDetailScreen}
            name={ROUTES.MARKETING_PROMO_DETAIL}
            options={{
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={SaleDetailScreen}
            name={ROUTES.MARKETING_SALE_DETAIL}
            options={{
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={PaymentsScreen}
            name={ROUTES.MORE_PAYMENTS}
            options={{
              title: 'Payments',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={ExpensesScreen}
            name={ROUTES.EXPENSES}
            options={{
              title: 'Expenses',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={InvoicesScreen}
            name={ROUTES.INVOICES}
            options={{
              title: 'Invoices',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            component={InvoiceDetailScreen}
            name={ROUTES.INVOICE_DETAIL}
            options={{
              title: 'Invoice',
              headerBackButtonDisplayMode: 'minimal',
              headerBackTitleVisible: false,
            }}
          />
        </Stack.Navigator>
      </TeamMembersProvider>
    </MarketingCampaignsProvider>
  );
}
