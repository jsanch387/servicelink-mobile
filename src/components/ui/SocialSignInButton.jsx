import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { Button } from './Button';

/** OAuth-style row (Google / Apple). Wire `onPress` from auth (e.g. Supabase). */
export function SocialSignInButton({
  provider,
  onPress,
  fullWidth = true,
  /** Shorter label + tighter padding for side-by-side rows */
  compact = false,
  disabled = false,
  loading = false,
  style,
  ...rest
}) {
  const { t } = useTranslation();
  const isGoogle = provider === 'google';
  const label = compact
    ? isGoogle
      ? t('auth.google')
      : t('auth.apple')
    : isGoogle
      ? t('auth.continueWithGoogle')
      : t('auth.continueWithApple');
  const a11yLabel = isGoogle ? t('auth.continueWithGoogle') : t('auth.continueWithApple');

  return (
    <Button
      {...rest}
      accessibilityLabel={a11yLabel}
      accessibilityState={{ busy: loading, disabled: disabled || loading }}
      compact={compact}
      disabled={disabled}
      fullWidth={fullWidth}
      hitSlop={6}
      iconName={isGoogle ? 'logo-google' : 'logo-apple'}
      iconSize={isGoogle ? 18 : 20}
      loading={loading}
      onPress={onPress ?? (() => {})}
      style={[!fullWidth && styles.flexInRow, style]}
      subduedWhenDisabled={false}
      title={label}
      variant="social"
    />
  );
}

const styles = StyleSheet.create({
  flexInRow: {
    alignSelf: 'stretch',
    flexBasis: 0,
    flexGrow: 1,
    minWidth: 0,
    width: '100%',
  },
});
