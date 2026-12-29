import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppShellGlow, AppText, Button } from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { safeUserFacingMessage } from '../../../utils/safeUserFacingMessage';
import { useAuth } from '../../auth';
import { AuthBrandLogo } from '../../auth/components/AuthBrandLogo';
import { useOnboardingGate } from '../../onboarding';
import { getRemovedFromTeamCopy } from '../constants/removedFromTeamCopy';

export function RemovedFromTeamScreen() {
  const { colors } = useTheme();
  useTranslation();
  const copy = getRemovedFromTeamCopy();
  const { signOut } = useAuth();
  const { startOwnBusiness } = useOnboardingGate();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = useCallback(async () => {
    setIsSigningOut(true);
    const { error } = await signOut();
    setIsSigningOut(false);
    if (error) {
      Alert.alert(copy.signOutFailed, safeUserFacingMessage(error));
    }
  }, [copy.signOutFailed, signOut]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        screen: {
          backgroundColor: colors.shell,
          flex: 1,
        },
        safe: {
          backgroundColor: 'transparent',
          flex: 1,
        },
        body: {
          flex: 1,
          justifyContent: 'center',
          paddingHorizontal: 24,
        },
        copy: {
          alignItems: 'center',
          marginTop: 28,
        },
        title: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.bold,
          fontSize: 28,
          letterSpacing: -0.6,
          lineHeight: 34,
          textAlign: 'center',
        },
        subtitle: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 16,
          lineHeight: 24,
          marginTop: 12,
          textAlign: 'center',
        },
        actions: {
          paddingBottom: 8,
          paddingHorizontal: 24,
          paddingTop: 12,
        },
        buttonGap: {
          height: 12,
        },
      }),
    [colors],
  );

  return (
    <View style={styles.screen} testID="removed-from-team-screen">
      <AppShellGlow />
      <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={styles.safe}>
        <View style={styles.body}>
          <AuthBrandLogo />
          <View style={styles.copy}>
            <AppText accessibilityRole="header" style={styles.title}>
              {copy.title}
            </AppText>
            <AppText style={styles.subtitle}>{copy.body}</AppText>
          </View>
        </View>
        <View style={styles.actions}>
          <Button
            accessibilityHint={copy.logOutHint}
            accessibilityLabel={copy.logOut}
            disabled={isSigningOut}
            fullWidth
            loading={isSigningOut}
            title={copy.logOut}
            onPress={() => void handleSignOut()}
          />
          <View style={styles.buttonGap} />
          <Button
            accessibilityHint={copy.startBusinessHint}
            accessibilityLabel={copy.startBusiness}
            disabled={isSigningOut}
            fullWidth
            title={copy.startBusiness}
            variant="secondary"
            onPress={startOwnBusiness}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}
