import { useNavigation, useRoute } from '@react-navigation/native';
import { useCallback, useLayoutEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import {
  HeaderTextButton,
  androidBalancedHeaderLeft,
  androidHeaderTitleBalanceRight,
} from '../../../components/ui';
import { useTheme } from '../../../theme';
import { useRequireBookingWrite } from '../../shop/hooks/useRequireBookingWrite';
import { CreateAppointmentFlow } from '../create-appointment/CreateAppointmentFlow';

/**
 * Entry point for creating a booking from the home FAB.
 * Nav header uses Cancel (not Back) so leaving clearly abandons the whole booking.
 */
export function CreateAppointmentScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation();
  useRequireBookingWrite();
  const route = useRoute();
  const prefilledCustomer = route.params?.prefilledCustomer ?? null;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          backgroundColor: colors.shell,
          flex: 1,
        },
      }),
    [colors],
  );

  const handleNavigationHeaderVisibility = useCallback(
    (hideNavigationHeader) => {
      navigation.setOptions({ headerShown: !hideNavigationHeader });
    },
    [navigation],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: androidBalancedHeaderLeft(() => (
        <HeaderTextButton
          accessibilityLabel={t('common.cancel')}
          label={t('common.cancel')}
          onPress={() => navigation.goBack()}
        />
      )),
      headerRight: androidHeaderTitleBalanceRight(),
    });

    return () => {
      navigation.setOptions({ headerShown: true, headerLeft: undefined, headerRight: undefined });
    };
  }, [navigation, t]);

  return (
    <View style={styles.root} testID="create-appt-screen">
      <CreateAppointmentFlow
        onImmersiveSubmitChange={handleNavigationHeaderVisibility}
        prefilledCustomer={prefilledCustomer}
      />
    </View>
  );
}
