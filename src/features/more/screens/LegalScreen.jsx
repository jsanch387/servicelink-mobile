import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Linking, ScrollView, StyleSheet, View } from 'react-native';
import { SettingsNavRow, SettingsSection } from '../../../components/ui';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { getWebPrivacyPolicyUrl, getWebTermsOfServiceUrl } from '../../../lib/webAppOrigin';
import { safeUserFacingMessage } from '../../../utils/safeUserFacingMessage';
import { useTheme } from '../../../theme';

export function LegalScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const tabBarHeight = useBottomTabBarHeight();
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
          paddingBottom: scrollBottomPad,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 16,
          width: '100%',
        },
      }),
    [colors, scrollBottomPad],
  );

  const handleOpenExternal = async (url, label) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (!supported) {
        Alert.alert(t('legal.unableToOpenLink'), t('legal.couldNotOpen', { label }));
        return;
      }
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert(t('legal.unableToOpenLink'), safeUserFacingMessage(error));
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        <SettingsSection first title={t('legal.documents')}>
          <SettingsNavRow
            icon="shield-checkmark-outline"
            label={t('legal.privacyPolicy')}
            onPress={() => {
              void handleOpenExternal(getWebPrivacyPolicyUrl(), t('legal.privacyPolicy'));
            }}
          />
          <SettingsNavRow
            icon="reader-outline"
            label={t('legal.termsOfService')}
            showDividerBelow={false}
            onPress={() => {
              void handleOpenExternal(getWebTermsOfServiceUrl(), t('legal.termsOfService'));
            }}
          />
        </SettingsSection>
      </ScrollView>
    </View>
  );
}
