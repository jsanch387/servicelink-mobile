import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import {
  nativeStackScreenOptions,
  nativeStackTitledOptions,
} from '../../../navigation/nativeStackScreenOptions';
import { ROUTES } from '../../../routes/routes';
import { useTheme } from '../../../theme';
import { CustomerDetailsScreen } from '../../customers/screens/CustomerDetailsScreen';
import { BookingActivityScreen } from '../screens/BookingActivityScreen';
import { BookingDetailsScreen } from '../screens/BookingDetailsScreen';
import { BookingsScreen } from '../screens/BookingsScreen';

const Stack = createNativeStackNavigator();

export function BookingsNavigator() {
  const { colors } = useTheme();
  const { t } = useTranslation();

  return (
    <Stack.Navigator screenOptions={nativeStackScreenOptions({ colors })}>
      <Stack.Screen
        component={BookingsScreen}
        name={ROUTES.BOOKINGS_LIST}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        component={BookingDetailsScreen}
        name={ROUTES.BOOKING_DETAILS}
        options={nativeStackTitledOptions(t('nav.bookingDetails'))}
      />
      <Stack.Screen
        component={BookingActivityScreen}
        name={ROUTES.BOOKING_ACTIVITY}
        options={nativeStackTitledOptions(t('nav.customerUpdates'))}
      />
      <Stack.Screen
        component={CustomerDetailsScreen}
        name={ROUTES.CUSTOMER_DETAILS}
        options={nativeStackTitledOptions(t('nav.customerDetails'))}
      />
    </Stack.Navigator>
  );
}
