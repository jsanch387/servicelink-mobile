import { useNavigation } from '@react-navigation/native';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppShellGlow,
  AppText,
  Button,
  SocialSignInButton,
  SurfaceTextField,
} from '../../../components/ui';
import { ROUTES } from '../../../routes/routes';
import { useTheme } from '../../../theme';
import { useAuth } from '..';
import { AuthBrandLogo } from '../components/AuthBrandLogo';
import { getAuthFormSharedStyles } from '../authFormStyles';
import { isAppReviewLoginEmail } from '../utils/appReviewLogin';

export function LoginScreen() {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { sendLoginCode, signInWithPassword, signInWithGoogle, signInWithApple } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [socialBusy, setSocialBusy] = useState(null);
  const [formError, setFormError] = useState('');
  const [formErrorHint, setFormErrorHint] = useState('');
  const [socialError, setSocialError] = useState('');
  const passwordFieldRef = useRef(null);

  const clearFormErrors = () => {
    setFormError('');
    setFormErrorHint('');
    setSocialError('');
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
        ...getAuthFormSharedStyles(colors),
        scrollContent: {
          flexGrow: 1,
        },
        centerBlock: {
          alignSelf: 'center',
          maxWidth: 400,
          width: '100%',
        },
        authHeadingSubtitleWide: {
          alignSelf: 'stretch',
          maxWidth: undefined,
          paddingHorizontal: 0,
          width: '100%',
        },
        textGroup: {
          alignItems: 'center',
          alignSelf: 'stretch',
        },
        welcomeTitle: {
          lineHeight: 34,
        },
        welcomeSubtitle: {
          marginTop: 6,
        },
        appReviewNote: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '500',
          letterSpacing: -0.1,
          lineHeight: 18,
          marginBottom: 16,
          marginTop: -8,
        },
        noAccountNote: {
          alignSelf: 'center',
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '400',
          letterSpacing: -0.1,
          lineHeight: 19,
          marginTop: 28,
          maxWidth: 300,
          textAlign: 'center',
        },
        socialError: {
          color: colors.danger,
          fontSize: 14,
          marginTop: 12,
          textAlign: 'center',
        },
      }),
    [colors],
  );

  const trimmedEmail = email.trim();
  const useAppReviewPasswordLogin = isAppReviewLoginEmail(trimmedEmail);

  const handleSendCode = async () => {
    Keyboard.dismiss();
    clearFormErrors();
    if (!trimmedEmail) {
      setFormError(t('auth.enterEmail'));
      return;
    }
    if (useAppReviewPasswordLogin) {
      if (!password) {
        setFormError(t('auth.enterPassword'));
        return;
      }
      setSubmitting(true);
      const { error } = await signInWithPassword(trimmedEmail, password);
      setSubmitting(false);
      if (error) {
        setFormError(error);
      }
      return;
    }
    setSubmitting(true);
    const { error, errorHint } = await sendLoginCode(trimmedEmail);
    setSubmitting(false);
    if (error) {
      setFormError(error);
      setFormErrorHint(errorHint ?? '');
      return;
    }
    navigation.navigate(ROUTES.LOGIN_EMAIL_CODE, { email: trimmedEmail });
  };

  const handleGoogleSignIn = async () => {
    Keyboard.dismiss();
    clearFormErrors();
    setSocialBusy('google');
    const { error, cancelled } = await signInWithGoogle();
    setSocialBusy(null);
    if (cancelled) {
      return;
    }
    if (error) {
      setSocialError(error);
    }
  };

  const handleAppleSignIn = async () => {
    Keyboard.dismiss();
    clearFormErrors();
    setSocialBusy('apple');
    const { error, cancelled } = await signInWithApple();
    setSocialBusy(null);
    if (cancelled) {
      return;
    }
    if (error) {
      setSocialError(error);
    }
  };

  const socialDisabled = submitting || socialBusy !== null;
  const showAppleSignIn = Platform.OS === 'ios';

  return (
    <View style={styles.screen} testID="login-screen">
      <AppShellGlow />
      <SafeAreaView style={styles.shellGlowSafe} edges={['top', 'left', 'right', 'bottom']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
          style={styles.shellGlowKeyboard}
        >
          <ScrollView
            bounces={false}
            contentContainerStyle={styles.scrollContent}
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.shellGlowScroll}
          >
            <Pressable
              accessible={false}
              onPress={() => Keyboard.dismiss()}
              style={styles.authScreenMain}
            >
              <View style={styles.centerBlock}>
                <View style={styles.header}>
                  <AuthBrandLogo markSize={80} spaced />
                  <View style={styles.textGroup}>
                    <AppText
                      accessibilityRole="header"
                      style={[styles.title, styles.authHeadingTitle, styles.welcomeTitle]}
                    >
                      {t('auth.welcome')}
                    </AppText>
                    <AppText
                      style={[
                        styles.subtitle,
                        styles.authHeadingSubtitle,
                        styles.authHeadingSubtitleWide,
                        styles.welcomeSubtitle,
                      ]}
                    >
                      {t('auth.loginSubtitle')}
                    </AppText>
                  </View>
                </View>

                <View style={styles.authFormPanel}>
                  <View style={styles.form}>
                    <SurfaceTextField
                      autoCapitalize="none"
                      autoComplete="email"
                      autoCorrect={false}
                      blurOnSubmit
                      errorHint={useAppReviewPasswordLogin ? undefined : formErrorHint || undefined}
                      errorText={useAppReviewPasswordLogin ? undefined : formError || undefined}
                      keyboardType="email-address"
                      label={t('common.email')}
                      onChangeText={(v) => {
                        setEmail(v);
                        if (formError) {
                          clearFormErrors();
                        }
                        if (password && !isAppReviewLoginEmail(v.trim())) {
                          setPassword('');
                        }
                      }}
                      onSubmitEditing={() => {
                        if (useAppReviewPasswordLogin) {
                          passwordFieldRef.current?.focus?.();
                          return;
                        }
                        void handleSendCode();
                      }}
                      placeholder="you@company.com"
                      returnKeyType={useAppReviewPasswordLogin ? 'next' : 'send'}
                      testID="login-email"
                      textContentType="username"
                      value={email}
                    />
                    {useAppReviewPasswordLogin ? (
                      <AppText accessibilityRole="text" style={styles.appReviewNote}>
                        {t('auth.appReviewNote')}
                      </AppText>
                    ) : null}
                    {useAppReviewPasswordLogin ? (
                      <SurfaceTextField
                        autoCapitalize="none"
                        autoComplete="password"
                        autoCorrect={false}
                        blurOnSubmit
                        errorText={formError || undefined}
                        label={t('common.password')}
                        onChangeText={(v) => {
                          setPassword(v);
                          if (formError) {
                            clearFormErrors();
                          }
                        }}
                        onSubmitEditing={() => void handleSendCode()}
                        placeholder={t('auth.passwordPlaceholder')}
                        ref={passwordFieldRef}
                        returnKeyType="go"
                        showPasswordToggle
                        testID="login-password"
                        textContentType="password"
                        value={password}
                      />
                    ) : null}
                    <Button
                      accessibilityLabel={
                        useAppReviewPasswordLogin ? t('auth.signIn') : t('auth.sendLoginCode')
                      }
                      disabled={socialDisabled}
                      fullWidth
                      loading={submitting}
                      onPress={handleSendCode}
                      testID="login-submit"
                      title={useAppReviewPasswordLogin ? t('auth.signIn') : t('auth.sendLoginCode')}
                    />

                    <View style={styles.divider}>
                      <View style={[styles.dividerLine, styles.dividerLineFill]} />
                      <AppText style={styles.dividerText}>{t('common.or')}</AppText>
                      <View style={[styles.dividerLine, styles.dividerLineFill]} />
                    </View>

                    <View style={styles.oauthStack}>
                      <SocialSignInButton
                        disabled={socialDisabled}
                        fullWidth
                        loading={socialBusy === 'google'}
                        onPress={handleGoogleSignIn}
                        provider="google"
                        testID="login-google"
                      />
                      {showAppleSignIn ? (
                        <SocialSignInButton
                          disabled={socialDisabled}
                          fullWidth
                          loading={socialBusy === 'apple'}
                          onPress={handleAppleSignIn}
                          provider="apple"
                          testID="login-apple"
                        />
                      ) : null}
                    </View>
                    {socialError ? (
                      <AppText accessibilityRole="alert" style={styles.socialError}>
                        {socialError}
                      </AppText>
                    ) : null}
                  </View>
                </View>

                <AppText accessibilityRole="text" style={styles.noAccountNote}>
                  {t('auth.noAccountNote')}
                </AppText>
              </View>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
