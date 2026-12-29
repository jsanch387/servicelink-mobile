import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppText,
  AppVersionFootnote,
  BetaLabel,
  SettingsNavRow,
  SettingsSection,
} from '../../../components/ui';
import { APP_LANGUAGE_ES, APP_LANGUAGE_SWITCH_ENABLED, useAppLanguage } from '../../../i18n';
import { resetAppUpdatesForDev } from '../../appUpdates';
import { clearTapToPayEducationSeen } from '../../tap-to-pay/native/presentTapToPayEducation';
import { resetNextUpCoachTipsForDev } from '../../home/dev/resetNextUpCoachTipsForDev';
import { resetOwnerPaymentFailedNoticeForDev } from '../../subscription/dev/resetOwnerPaymentFailedNoticeForDev';
import { ROUTES } from '../../../routes/routes';
import { useTheme } from '../../../theme';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { LanguagePickerSheet } from '../components/LanguagePickerSheet';
import { useShopAccess } from '../../shop';
import { useInvoiceAccess } from '../../invoicing/hooks/useInvoiceAccess';
import { useSubscriptionsAccess } from '../../subscriptions/hooks/useSubscriptionsAccess';
import { isTapToPayPlatformSupported } from '../../tap-to-pay/constants/tapToPayFeatureFlags';
import { useTeamMembers } from '../../team';

export function MoreScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { language, setLanguage } = useAppLanguage();
  const navigation = useNavigation();
  const tabBarHeight = useBottomTabBarHeight();
  const subscriptionsAccess = useSubscriptionsAccess();
  const { canSeeOffice, canManageBilling, canManagePayments, canManageTeam } = useShopAccess();
  const invoicesAccess = useInvoiceAccess();
  const showInvoices = invoicesAccess.canSeeInvoices;
  const team = useTeamMembers();
  const scrollBottomPad = 28 + Math.max(tabBarHeight, 72);
  const [languageSheetVisible, setLanguageSheetVisible] = useState(false);
  const languageValue =
    language === APP_LANGUAGE_ES ? t('account.languageSpanish') : t('account.languageEnglish');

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
        <AppText style={styles.screenTitle}>{t('more.title')}</AppText>
        <SettingsSection first title={t('more.sectionBusiness')}>
          {canSeeOffice ? (
            <SettingsNavRow
              icon="robot-outline"
              iconLibrary="material-community"
              label={t('nav.assistant')}
              labelAccessory={<BetaLabel />}
              onPress={() => navigation.navigate(ROUTES.ASSISTANT)}
            />
          ) : null}
          {canSeeOffice ? (
            <SettingsNavRow
              icon="storefront-outline"
              label={t('nav.bookingPage')}
              onPress={() => navigation.navigate(ROUTES.BOOKING_LINK)}
            />
          ) : null}
          <SettingsNavRow
            icon="qr-code-outline"
            label={t('nav.qrCode')}
            showDividerBelow={canSeeOffice}
            onPress={() => navigation.navigate(ROUTES.QR_CODE)}
          />
          {canSeeOffice ? (
            <>
              <SettingsNavRow
                icon="albums-outline"
                label={t('nav.services')}
                onPress={() => navigation.navigate(ROUTES.SERVICES_LIST)}
              />
              <SettingsNavRow
                icon="time-outline"
                label={t('nav.availability')}
                onPress={() => navigation.navigate(ROUTES.AVAILABILITY)}
              />
              <SettingsNavRow
                icon="star-outline"
                label={t('nav.reviews')}
                onPress={() => navigation.navigate(ROUTES.REVIEWS)}
              />
              {canManageTeam && team.showTeamRow ? (
                <SettingsNavRow
                  icon="account-group-outline"
                  iconLibrary="material-community"
                  label={t('nav.team')}
                  onPress={() => navigation.navigate(ROUTES.TEAM)}
                />
              ) : null}
              <SettingsNavRow
                icon="megaphone-outline"
                label={t('nav.marketing')}
                showDividerBelow={false}
                onPress={() => navigation.navigate(ROUTES.MARKETING)}
              />
            </>
          ) : null}
        </SettingsSection>

        {canSeeOffice ? (
          <SettingsSection title={t('more.sectionMoney')}>
            <SettingsNavRow
              icon="document-text-outline"
              label={t('nav.quotes')}
              onPress={() => navigation.navigate(ROUTES.QUOTES)}
            />
            {canManagePayments ? (
              <SettingsNavRow
                icon="card-outline"
                label={t('nav.payments')}
                onPress={() => navigation.navigate(ROUTES.MORE_PAYMENTS)}
              />
            ) : null}
            {showInvoices ? (
              <SettingsNavRow
                icon="documents-outline"
                label={t('nav.invoices')}
                onPress={() => navigation.navigate(ROUTES.INVOICES)}
              />
            ) : null}
            {canManageBilling && subscriptionsAccess.featureEnabled ? (
              <SettingsNavRow
                icon="layers-outline"
                label={t('nav.subscriptions')}
                onPress={() => navigation.navigate(ROUTES.SUBSCRIPTIONS)}
              />
            ) : null}
            <SettingsNavRow
              icon="receipt-outline"
              label={t('nav.expenses')}
              showDividerBelow={false}
              onPress={() => navigation.navigate(ROUTES.EXPENSES)}
            />
          </SettingsSection>
        ) : null}

        <SettingsSection title={t('more.sectionAccount')}>
          <SettingsNavRow
            icon="person-outline"
            label={t('nav.account')}
            onPress={() => navigation.navigate(ROUTES.ACCOUNT_SETTINGS)}
          />
          {APP_LANGUAGE_SWITCH_ENABLED ? (
            <SettingsNavRow
              accessibilityLabel={t('account.languageA11y', { value: languageValue })}
              icon="globe-outline"
              label={t('account.language')}
              value={languageValue}
              onPress={() => setLanguageSheetVisible(true)}
            />
          ) : null}
          <SettingsNavRow
            icon="notifications-outline"
            label={t('nav.notifications')}
            showDividerBelow={false}
            onPress={() => navigation.navigate(ROUTES.NOTIFICATIONS)}
          />
        </SettingsSection>

        <SettingsSection title={t('more.sectionSupport')}>
          {isTapToPayPlatformSupported() ? (
            <SettingsNavRow
              icon="help-circle-outline"
              label={t('nav.help')}
              onPress={() => navigation.navigate(ROUTES.HELP)}
            />
          ) : null}
          <SettingsNavRow
            icon="chatbubble-ellipses-outline"
            label={t('nav.contactUs')}
            onPress={() => navigation.navigate(ROUTES.SUPPORT)}
          />
          <SettingsNavRow
            icon="newspaper-outline"
            label={t('nav.privacyAndTerms')}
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
      <LanguagePickerSheet
        language={language}
        visible={languageSheetVisible}
        onRequestClose={() => setLanguageSheetVisible(false)}
        onSelect={(next) => {
          void setLanguage(next);
          setLanguageSheetVisible(false);
        }}
      />
    </SafeAreaView>
  );
}
