import { useNavigation } from '@react-navigation/native';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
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

export function SignUpScreen() {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { signUp, signInWithGoogle, signInWithApple } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [socialBusy, setSocialBusy] = useState(null);
  const [formError, setFormError] = useState('');
  const passwordFieldRef = useRef(null);
  const confirmPasswordFieldRef = useRef(null);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        ...getAuthFormSharedStyles(colors),
        formError: {
          color: colors.danger,
          fontSize: 14,
          marginBottom: 12,
          textAlign: 'center',
        },
      }),
    [colors],
  );

  const handleSignUp = async () => {
    Keyboard.dismiss();
    setFormError('');
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setFormError(t('auth.enterEmailAndPassword'));
      return;
    }
    if (password !== confirmPassword) {
      setFormError(t('auth.passwordsDoNotMatch'));
      return;
    }
    if (password.length < 6) {
      setFormError(t('auth.passwordMinLength'));
      return;
    }
    setSubmitting(true);
    const { error, needsEmailConfirmation } = await signUp(trimmedEmail, password);
    setSubmitting(false);
    if (error) {
      setFormError(error);
      return;
    }
    if (needsEmailConfirmation) {
      navigation.navigate(ROUTES.CHECK_YOUR_EMAIL, { email: trimmedEmail });
      return;
    }
  };

  const goToLogin = () => {
    navigation.navigate(ROUTES.LOGIN);
  };

  const handleGoogleSignIn = async () => {
    Keyboard.dismiss();
    setFormError('');
    setSocialBusy('google');
    const { error, cancelled } = await signInWithGoogle();
    setSocialBusy(null);
    if (cancelled) {
      return;
    }
    if (error) {
      setFormError(error);
      return;
    }
  };

  const handleAppleSignIn = async () => {
    Keyboard.dismiss();
    setFormError('');
    setSocialBusy('apple');
    const { error, cancelled } = await signInWithApple();
    setSocialBusy(null);
    if (cancelled) {
      return;
    }
    if (error) {
      setFormError(error);
    }
  };

  return (
    <View style={styles.screen}>
      <AppShellGlow />
      <SafeAreaView style={styles.shellGlowSafe} edges={['top', 'left', 'right', 'bottom']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
          style={styles.shellGlowKeyboard}
        >
          <View style={styles.shellGlowScroll}>
            <Pressable
              accessible={false}
              onPress={() => Keyboard.dismiss()}
              style={styles.authScreenMain}
            >
              <View style={styles.centerBlock}>
                <View style={styles.header}>
                  <AuthBrandLogo markSize={80} spaced />
                  <AppText style={[styles.title, styles.authHeadingTitle]}>
                    {t('auth.createAccount')}
                  </AppText>
                  <AppText style={[styles.subtitle, styles.authHeadingSubtitle]}>
                    {t('auth.signUpSubtitle')}
                  </AppText>
                </View>

                <View style={styles.authFormPanel}>
                  <View style={styles.form}>
                    <SurfaceTextField
                      autoCapitalize="none"
                      autoComplete="email"
                      autoCorrect={false}
                      blurOnSubmit={false}
                      keyboardType="email-address"
                      label={t('common.email')}
                      onChangeText={(v) => {
                        setEmail(v);
                        if (formError) {
                          setFormError('');
                        }
                      }}
                      onSubmitEditing={() => passwordFieldRef.current?.focus()}
                      placeholder="you@company.com"
                      returnKeyType="next"
                      textContentType="emailAddress"
                      value={email}
                    />
                    <SurfaceTextField
                      ref={passwordFieldRef}
                      autoComplete="password-new"
                      blurOnSubmit={false}
                      label={t('common.password')}
                      onChangeText={(v) => {
                        setPassword(v);
                        if (formError) {
                          setFormError('');
                        }
                      }}
                      onSubmitEditing={() => confirmPasswordFieldRef.current?.focus()}
                      placeholder={t('auth.createPasswordPlaceholder')}
                      returnKeyType="next"
                      showPasswordToggle
                      textContentType="newPassword"
                      value={password}
                    />
                    <SurfaceTextField
                      ref={confirmPasswordFieldRef}
                      autoComplete="password-new"
                      blurOnSubmit
                      label={t('auth.confirmPassword')}
                      onChangeText={(v) => {
                        setConfirmPassword(v);
                        if (formError) {
                          setFormError('');
                        }
                      }}
                      onSubmitEditing={() => Keyboard.dismiss()}
                      placeholder={t('auth.confirmPasswordPlaceholder')}
                      returnKeyType="done"
                      showPasswordToggle
                      textContentType="newPassword"
                      value={confirmPassword}
                    />
                    {formError ? <AppText style={styles.formError}>{formError}</AppText> : null}
                    <Button
                      accessibilityLabel={t('auth.signUp')}
                      fullWidth
                      loading={submitting}
                      onPress={handleSignUp}
                      title={t('auth.signUp')}
                    />

                    <View style={styles.divider}>
                      <View style={[styles.dividerLine, styles.dividerLineFill]} />
                      <AppText style={styles.dividerText}>{t('common.or')}</AppText>
                      <View style={[styles.dividerLine, styles.dividerLineFill]} />
                    </View>

                    <View style={styles.oauthStack}>
                      <SocialSignInButton
                        disabled={submitting || socialBusy !== null}
                        fullWidth
                        loading={socialBusy === 'google'}
                        onPress={handleGoogleSignIn}
                        provider="google"
                      />
                      <SocialSignInButton
                        disabled={submitting || socialBusy !== null}
                        fullWidth
                        loading={socialBusy === 'apple'}
                        onPress={handleAppleSignIn}
                        provider="apple"
                      />
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.footer}>
                <AppText style={styles.footerPrompt}>{t('auth.alreadyHaveAccount')} </AppText>
                <Pressable accessibilityRole="button" hitSlop={8} onPress={goToLogin}>
                  <AppText style={styles.footerLinkStrong}>{t('auth.signIn')}</AppText>
                </Pressable>
              </View>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
