import { Platform, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';

/**
 * Liquid Glass on iOS 26+ when `expo-glass-effect` is in the binary.
 * Older iOS and builds without that native view get a translucent fill.
 * Android gets a solid input fill. A see-through field reads poorly there.
 *
 * Importing the native view throws when the binary does not include it,
 * so the require stays inside a guard and never reaches an over-the-air
 * install that cannot render it.
 */
let nativeGlass;

function loadNativeGlass() {
  if (nativeGlass !== undefined) return nativeGlass;
  if (Platform.OS !== 'ios') {
    nativeGlass = null;
    return null;
  }
  try {
    const glass = require('expo-glass-effect');
    nativeGlass = glass.isGlassEffectAPIAvailable() ? glass : null;
  } catch {
    nativeGlass = null;
  }
  return nativeGlass;
}

function fallbackChrome(isDark, colors) {
  if (Platform.OS === 'android') {
    return {
      backgroundColor: colors.inputBg,
      borderColor: colors.inputBorder,
      borderWidth: StyleSheet.hairlineWidth,
    };
  }
  return {
    backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.78)',
    borderColor: isDark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.08)',
    borderWidth: StyleSheet.hairlineWidth,
  };
}

/**
 * @param {{
 *   children?: import('react').ReactNode;
 *   style?: import('react-native').StyleProp<import('react-native').ViewStyle>;
 *   glassEffectStyle?: 'regular' | 'clear';
 * }} props
 */
export function GlassSurface({ children, style, glassEffectStyle = 'regular', ...rest }) {
  const { scheme, isDark, colors } = useTheme();
  const glass = loadNativeGlass();

  if (glass?.GlassView) {
    const NativeGlass = glass.GlassView;
    return (
      <NativeGlass colorScheme={scheme} glassEffectStyle={glassEffectStyle} style={style} {...rest}>
        {children}
      </NativeGlass>
    );
  }

  return (
    <View style={[fallbackChrome(isDark, colors), style]} {...rest}>
      {children}
    </View>
  );
}
