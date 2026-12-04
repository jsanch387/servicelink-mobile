import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { useMemo } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppText,
  AppVersionFootnote,
  BetaLabel,
  SettingsNavRow,
  SettingsSection,
} from '../../../components/ui';
import { useAuth } from '../../auth';
import { canSeeAssistant } from '../../assistant/constants/assistantFeatureFlags';
import { resetAppUpdatesForDev } from '../../appUpdates';
import { clearTapToPayEducationSeen } from '../../tap-to-pay/native/presentTapToPayEducation';
import { resetNextUpCoachTipsForDev } from '../../home/dev/resetNextUpCoachTipsForDev';
import { resetOwnerPaymentFailedNoticeForDev } from '../../subscription/dev/resetOwnerPaymentFailedNoticeForDev';
import { ROUTES } from '../../../routes/routes';
import { useTheme } from '../../../theme';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { CONTACT_US_ROW_LABEL } from '../../help/constants/helpCopy';
import { useShopAccess } from '../../shop';
import { useInvoiceAccess } from '../../invoicing/hooks/useInvoiceAccess';
import { useSubscriptionsAccess } from '../../subscriptions/hooks/useSubscriptionsAccess';
import { isTapToPayPlatformSupported } from '../../tap-to-pay/constants/tapToPayFeatureFlags';
import { useTeamMembers } from '../../team';

export function MoreScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const { user } = useAuth();
  const tabBarHeight = useBottomTabBarHeight();
  const subscriptionsAccess = useSubscriptionsAccess();
  const { canSeeOffice, canManageBilling, canManagePayments, canManageTeam } = useShopAccess();
  const showAssistant = canSeeOffice && canSeeAssistant(user?.email);
  const invoicesAccess = useInvoiceAccess();
  const showInvoices = invoicesAccess.canSeeInvoices;
  const team = useTeamMembers();
  const scrollBottomPad = 28 + Math.max(tabBarHeight, 72);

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
          paddingTop: 12,
          width: '100%',
        },
        screenTitle: {
          color: colors.text,
          fontSize: 28,
          fontWeight: '700',
          letterSpacing: -0.3,
          marginBottom: 20,
        },
      }),
    [colors, scrollBottomPad],
  );

  const handleDevResetAppUpdates = () => {
    void Promise.all([
      resetAppUpdatesForDev(),
      clearTapToPayEducationSeen(),
      resetNextUpCoachTipsForDev(),
      resetOwnerPaymentFailedNoticeForDev(),
    ]).then(() => {
      Alert.alert(
        'Dev',
        "What's new, Tap to Pay, Next Up coach tips, Try it, and Pro payment notice reset.",
      );
    });
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        <AppText style={styles.screenTitle}>More</AppText>
        <SettingsSection first title="Business">
          {showAssistant ? (
            <SettingsNavRow
              icon="robot-outline"
              iconLibrary="material-community"
              label="Assistant"
              labelAccessory={<BetaLabel />}
              onPress={() => navigation.navigate(ROUTES.ASSISTANT)}
            />
          ) : null}
          {canSeeOffice ? (
            <SettingsNavRow
              icon="storefront-outline"
              label="Booking page"
              onPress={() => navigation.navigate(ROUTES.BOOKING_LINK)}
            />
          ) : null}
          <SettingsNavRow
            icon="qr-code-outline"
            label="QR code"
            showDividerBelow={canSeeOffice}
            onPress={() => navigation.navigate(ROUTES.QR_CODE)}
          />
          {canSeeOffice ? (
            <>
              <SettingsNavRow
                icon="albums-outline"
                label="Services"
                onPress={() => navigation.navigate(ROUTES.SERVICES_LIST)}
              />
              <SettingsNavRow
                icon="time-outline"
                label="Availability"
                onPress={() => navigation.navigate(ROUTES.AVAILABILITY)}
              />
              <SettingsNavRow
                icon="star-outline"
                label="Reviews"
                onPress={() => navigation.navigate(ROUTES.REVIEWS)}
              />
              {canManageTeam && team.showTeamRow ? (
                <SettingsNavRow
                  icon="account-group-outline"
                  iconLibrary="material-community"
                  label="Team"
                  onPress={() => navigation.navigate(ROUTES.TEAM)}
                />
              ) : null}
              <SettingsNavRow
                icon="megaphone-outline"
                label="Marketing"
                showDividerBelow={false}
                onPress={() => navigation.navigate(ROUTES.MARKETING)}
              />
            </>
          ) : null}
        </SettingsSection>

        {canSeeOffice ? (
          <SettingsSection title="Money">
            <SettingsNavRow
              icon="document-text-outline"
              label="Quotes"
              onPress={() => navigation.navigate(ROUTES.QUOTES)}
            />
            {canManagePayments ? (
              <SettingsNavRow
                icon="card-outline"
                label="Payments"
                onPress={() => navigation.navigate(ROUTES.MORE_PAYMENTS)}
              />
            ) : null}
            {showInvoices ? (
              <SettingsNavRow
                icon="documents-outline"
                label="Invoices"
                onPress={() => navigation.navigate(ROUTES.INVOICES)}
              />
            ) : null}
            {canManageBilling && subscriptionsAccess.featureEnabled ? (
              <SettingsNavRow
                icon="layers-outline"
                label="Subscriptions"
                onPress={() => navigation.navigate(ROUTES.SUBSCRIPTIONS)}
              />
            ) : null}
            <SettingsNavRow
              icon="receipt-outline"
              label="Expenses"
              showDividerBelow={false}
              onPress={() => navigation.navigate(ROUTES.EXPENSES)}
            />
          </SettingsSection>
        ) : null}

        <SettingsSection title="Account">
          <SettingsNavRow
            icon="person-outline"
            label="Account"
            onPress={() => navigation.navigate(ROUTES.ACCOUNT_SETTINGS)}
          />
          <SettingsNavRow
            icon="notifications-outline"
            label="Notifications"
            showDividerBelow={false}
            onPress={() => navigation.navigate(ROUTES.NOTIFICATIONS)}
          />
        </SettingsSection>

        <SettingsSection title="Support">
          {isTapToPayPlatformSupported() ? (
            <SettingsNavRow
              icon="help-circle-outline"
              label="Help"
              onPress={() => navigation.navigate(ROUTES.HELP)}
            />
          ) : null}
          <SettingsNavRow
            icon="chatbubble-ellipses-outline"
            label={CONTACT_US_ROW_LABEL}
            onPress={() => navigation.navigate(ROUTES.SUPPORT)}
          />
          <SettingsNavRow
            icon="newspaper-outline"
            label="Privacy & terms"
            showDividerBelow={false}
            onPress={() => navigation.navigate(ROUTES.LEGAL)}
          />
        </SettingsSection>

        {typeof __DEV__ !== 'undefined' && __DEV__ ? (
          <Pressable
            accessibilityHint="Dev only: long press to reset what's new, Tap to Pay, and Next Up coach tips"
            accessibilityRole="button"
            onLongPress={handleDevResetAppUpdates}
          >
            <AppVersionFootnote />
          </Pressable>
        ) : (
          <AppVersionFootnote />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
