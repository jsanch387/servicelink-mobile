import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import {
  nativeStackScreenOptions,
  nativeStackTitledOptions,
} from '../../../navigation/nativeStackScreenOptions';
import { ROUTES } from '../../../routes/routes';
import { useTheme } from '../../../theme';
import { SubscriptionDetailScreen } from '../../subscriptions';
import { CustomerDetailsScreen } from '../screens/CustomerDetailsScreen';
import { CustomersScreen } from '../screens/CustomersScreen';
import { MaintenanceInviteScreen } from '../maintenance-invite/screens/MaintenanceInviteScreen';

const Stack = createNativeStackNavigator();

export function CustomersNavigator() {
  const { colors } = useTheme();
  const { t } = useTranslation();

  return (
    <Stack.Navigator screenOptions={nativeStackScreenOptions({ colors })}>
      <Stack.Screen
        component={CustomersScreen}
        name={ROUTES.CUSTOMERS_LIST}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        component={CustomerDetailsScreen}
        name={ROUTES.CUSTOMER_DETAILS}
        options={nativeStackTitledOptions(t('nav.customerDetails'))}
      />
      <Stack.Screen
        component={MaintenanceInviteScreen}
        name={ROUTES.MAINTENANCE_INVITE}
        options={nativeStackTitledOptions(t('nav.maintenanceOffer'))}
      />
      <Stack.Screen
        component={SubscriptionDetailScreen}
        name={ROUTES.SUBSCRIPTION_DETAIL}
        options={{
          headerBackButtonDisplayMode: 'minimal',
          headerBackTitleVisible: false,
        }}
      />
    </Stack.Navigator>
  );
}
