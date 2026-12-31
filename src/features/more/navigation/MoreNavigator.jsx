import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import {
  nativeStackScreenOptions,
  nativeStackTitledOptions,
} from '../../../navigation/nativeStackScreenOptions';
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
import { ReviewsScreen } from '../../reviews';
import { ExpensesScreen } from '../../expenses';
import { InvoiceDetailScreen, InvoicesScreen } from '../../invoicing';
import { TeamMemberDetailsScreen, TeamMembersProvider, TeamScreen } from '../../team';

const Stack = createNativeStackNavigator();

export function MoreNavigator() {
  const { colors } = useTheme();
  const { t } = useTranslation();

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
            options={nativeStackTitledOptions(t('nav.account'))}
          />
          <Stack.Screen
            component={NotificationSettingsScreen}
            name={ROUTES.NOTIFICATIONS}
            options={nativeStackTitledOptions(t('nav.notificationSettings'))}
          />
          <Stack.Screen
            component={SentTextsScreen}
            name={ROUTES.SENT_TEXTS}
            options={nativeStackTitledOptions(t('nav.messagesSent'))}
          />
          <Stack.Screen
            component={CustomerSmsUpsellScreen}
            name={ROUTES.CUSTOMER_SMS_UPSELL}
            options={nativeStackTitledOptions(t('nav.customerNotifications'))}
          />
          <Stack.Screen
            component={HelpScreen}
            name={ROUTES.HELP}
            options={nativeStackTitledOptions(t('nav.help'))}
          />
          <Stack.Screen
            component={SupportScreen}
            name={ROUTES.SUPPORT}
            options={nativeStackTitledOptions(t('nav.contactUs'))}
          />
          <Stack.Screen
            component={LegalScreen}
            name={ROUTES.LEGAL}
            options={nativeStackTitledOptions(t('nav.privacyAndTerms'))}
          />
          <Stack.Screen
            component={ServicesScreen}
            name={ROUTES.SERVICES_LIST}
            options={nativeStackTitledOptions(t('nav.services'))}
          />
          <Stack.Screen
            component={AddServiceScreen}
            name={ROUTES.SERVICES_CREATE}
            options={nativeStackTitledOptions(t('nav.newService'))}
          />
          <Stack.Screen
            component={ServiceEditScreen}
            name={ROUTES.SERVICES_EDIT}
            options={nativeStackTitledOptions(t('nav.editService'))}
          />
          <Stack.Screen
            component={AvailabilityScreen}
            name={ROUTES.AVAILABILITY}
            options={nativeStackTitledOptions(t('nav.availability'))}
          />
          <Stack.Screen
            component={QuotesScreen}
            name={ROUTES.QUOTES}
            options={nativeStackTitledOptions(t('nav.quotes'))}
          />
          <Stack.Screen
            component={ReviewsScreen}
            name={ROUTES.REVIEWS}
            options={nativeStackTitledOptions(t('nav.reviews'))}
          />
          <Stack.Screen
            component={AssistantScreen}
            name={ROUTES.ASSISTANT}
            options={nativeStackTitledOptions(t('nav.assistant'))}
          />
          <Stack.Screen
            component={AssistantActionScreen}
            name={ROUTES.ASSISTANT_ACTION}
            options={nativeStackTitledOptions('')}
          />
          <Stack.Screen
            component={TeamScreen}
            name={ROUTES.TEAM}
            options={nativeStackTitledOptions(t('nav.team'))}
          />
          <Stack.Screen
            component={TeamMemberDetailsScreen}
            name={ROUTES.TEAM_MEMBER_DETAILS}
            options={nativeStackTitledOptions(t('nav.teamMember'))}
          />
          <Stack.Screen
            component={MaintenanceScreen}
            name={ROUTES.MAINTENANCE}
            options={nativeStackTitledOptions(t('nav.maintenanceDetails'))}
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
            options={nativeStackTitledOptions(t('nav.subscriptions'))}
          />
          <Stack.Screen
            component={SubscriptionDetailScreen}
            name={ROUTES.SUBSCRIPTION_DETAIL}
            options={nativeStackTitledOptions(t('nav.subscriber'))}
          />
          <Stack.Screen
            component={SubscriptionPlanDetailScreen}
            name={ROUTES.SUBSCRIPTION_PLAN_DETAIL}
            options={nativeStackTitledOptions(t('nav.subscriptionDetails'))}
          />
          <Stack.Screen
            component={SubscriptionPlanFormScreen}
            name={ROUTES.SUBSCRIPTION_PLAN_FORM}
            options={nativeStackTitledOptions(t('nav.newSubscription'))}
          />
          <Stack.Screen
            component={SubscriptionPlanOptionScreen}
            name={ROUTES.SUBSCRIPTION_PLAN_OPTION}
            options={nativeStackTitledOptions(t('nav.newOption'))}
          />
          <Stack.Screen
            component={SubscriptionPlanSubscribersScreen}
            name={ROUTES.SUBSCRIPTION_PLAN_SUBSCRIBERS}
            options={nativeStackTitledOptions(t('nav.subscribers'))}
          />
          <Stack.Screen
            component={CustomerDetailsScreen}
            name={ROUTES.CUSTOMER_DETAILS}
            options={nativeStackTitledOptions(t('nav.customerDetails'))}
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
            options={nativeStackTitledOptions(t('nav.bookingPage'))}
          />
          <Stack.Screen
            component={QrCodeScreen}
            name={ROUTES.QR_CODE}
            options={nativeStackTitledOptions(t('nav.qrCode'))}
          />
          <Stack.Screen
            component={MarketingScreen}
            name={ROUTES.MARKETING}
            options={nativeStackTitledOptions(t('nav.marketing'))}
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
            options={nativeStackTitledOptions(t('nav.payments'))}
          />
          <Stack.Screen
            component={ExpensesScreen}
            name={ROUTES.EXPENSES}
            options={nativeStackTitledOptions(t('nav.expenses'))}
          />
          <Stack.Screen
            component={InvoicesScreen}
            name={ROUTES.INVOICES}
            options={nativeStackTitledOptions(t('nav.invoices'))}
          />
          <Stack.Screen
            component={InvoiceDetailScreen}
            name={ROUTES.INVOICE_DETAIL}
            options={nativeStackTitledOptions(t('nav.invoice'))}
          />
        </Stack.Navigator>
      </TeamMembersProvider>
    </MarketingCampaignsProvider>
  );
}
