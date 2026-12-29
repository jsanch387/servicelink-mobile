import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { createElement, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AccessibilityInfo,
  Animated,
  BackHandler,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Button } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { getAssistantCopy, getAssistantStepOf } from '../constants/assistantCopy';

/** Blur only when this binary includes ExpoBlur. A missing view crashes older installs. */
let welcomeBlurView = null;
let welcomeBlurChecked = false;

function welcomeBlurReady() {
  if (!welcomeBlurChecked) {
    welcomeBlurChecked = true;
    try {
      const available = Boolean(globalThis.expo?.getViewConfig?.('ExpoBlur', 'ExpoBlurView'));
      welcomeBlurView = available ? require('expo-blur').BlurView : null;
    } catch {
      welcomeBlurView = null;
    }
  }
  return welcomeBlurView;
}

function WelcomeBlur({ isDark }) {
  const Impl = welcomeBlurReady();
  if (!Impl) return null;
  return createElement(Impl, {
    intensity: 48,
    pointerEvents: 'none',
    style: StyleSheet.absoluteFill,
    tint: isDark ? 'dark' : 'light',
  });
}

/**
 * First-time Assistant intro. Skip and Get started both dismiss.
 *
 * @param {{ visible?: boolean; onDismiss?: () => void }} props
 */
export function AssistantWelcomeModal({ visible = false, onDismiss }) {
  const { colors, isDark } = useTheme();
  useTranslation();
  const copy = getAssistantCopy();
  const steps = copy.welcomeSteps;
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const wiggle = useRef(new Animated.Value(0)).current;
  const dismiss = onDismiss ?? (() => {});
  const current = steps[step] ?? steps[0];
  const isLast = step === steps.length - 1;

  useEffect(() => {
    if (!visible) setStep(0);
  }, [visible]);

  useEffect(() => {
    if (!visible) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onDismiss?.();
      return true;
    });
    return () => sub.remove();
  }, [onDismiss, visible]);

  useEffect(() => {
    if (!visible) return undefined;
    let cancelled = false;
    wiggle.setValue(0);
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled || reduce) return;
      Animated.sequence([
        Animated.timing(wiggle, {
          toValue: 1,
          duration: 140,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(wiggle, { toValue: 2, duration: 140, useNativeDriver: true }),
        Animated.timing(wiggle, { toValue: 3, duration: 140, useNativeDriver: true }),
        Animated.timing(wiggle, {
          toValue: 4,
          duration: 180,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();
    });
    return () => {
      cancelled = true;
      wiggle.stopAnimation();
    };
  }, [step, visible, wiggle]);

  const wiggleStyle = {
    transform: [
      {
        rotate: wiggle.interpolate({
          inputRange: [0, 1, 2, 3, 4],
          outputRange: ['0deg', '-8deg', '7deg', '-4deg', '0deg'],
        }),
      },
    ],
  };

  const frosted = Boolean(welcomeBlurReady());

  const styles = useMemo(
    () =>
      StyleSheet.create({
        frost: {
          bottom: 0,
          left: 0,
          position: 'absolute',
          right: 0,
          top: 0,
          zIndex: 20,
        },
        stage: {
          flex: 1,
          justifyContent: 'center',
          paddingBottom: Math.max(insets.bottom, 16),
          paddingHorizontal: 22,
          paddingTop: Math.max(insets.top, 16),
        },
        blur: {
          ...StyleSheet.absoluteFillObject,
        },
        dim: {
          ...StyleSheet.absoluteFillObject,
          backgroundColor: frosted
            ? isDark
              ? 'rgba(0, 0, 0, 0.28)'
              : 'rgba(0, 0, 0, 0.18)'
            : isDark
              ? 'rgba(0, 0, 0, 0.72)'
              : 'rgba(0, 0, 0, 0.4)',
        },
        card: {
          alignSelf: 'center',
          backgroundColor: colors.cardSurface,
          borderColor: colors.border,
          borderRadius: 22,
          borderWidth: 1,
          maxWidth: 400,
          paddingBottom: 22,
          paddingHorizontal: 22,
          paddingTop: 18,
          width: '100%',
        },
        skipRow: {
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'flex-end',
          width: '100%',
        },
        skipHit: {
          justifyContent: 'center',
          minHeight: 44,
          paddingLeft: 12,
        },
        skip: {
          color: colors.textMuted,
          fontSize: 15,
        },
        mark: {
          alignItems: 'center',
          alignSelf: 'center',
          backgroundColor: colors.buttonPrimaryBg,
          borderRadius: 36,
          height: 72,
          justifyContent: 'center',
          marginBottom: 20,
          marginTop: 4,
          width: 72,
        },
        title: {
          color: colors.text,
          fontSize: 22,
          fontWeight: '600',
          letterSpacing: -0.4,
          lineHeight: 28,
          textAlign: 'center',
        },
        body: {
          color: colors.textMuted,
          fontSize: 15,
          lineHeight: 22,
          marginTop: 12,
          textAlign: 'center',
        },
        bullets: {
          alignSelf: 'center',
          gap: 12,
          marginTop: 18,
          maxWidth: 300,
          width: '100%',
        },
        bullet: {
          alignItems: 'flex-start',
          flexDirection: 'row',
          width: '100%',
        },
        bulletIcon: {
          alignItems: 'center',
          height: 20,
          justifyContent: 'center',
          width: 20,
        },
        bulletLabel: {
          flex: 1,
          justifyContent: 'center',
          marginLeft: 10,
          minWidth: 0,
        },
        bulletText: {
          color: colors.text,
          fontSize: 15,
          lineHeight: 20,
        },
        footer: {
          marginTop: 22,
        },
        dots: {
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'center',
        },
        dotHit: {
          alignItems: 'center',
          height: 44,
          justifyContent: 'center',
          width: 28,
        },
        dot: {
          backgroundColor: colors.borderStrong,
          borderRadius: 3,
          height: 6,
          width: 6,
        },
        dotOn: {
          backgroundColor: colors.text,
          width: 20,
        },
        actions: {
          alignItems: 'center',
          flexDirection: 'row',
          marginTop: 4,
        },
        backCol: {
          marginRight: 8,
        },
        nextCol: {
          flex: 1,
          minWidth: 0,
        },
      }),
    [colors, frosted, insets.bottom, insets.top, isDark],
  );

  if (!visible) return null;

  return (
    <>
      <View pointerEvents="none" style={styles.frost}>
        <WelcomeBlur isDark={isDark} />
        <View style={styles.dim} />
      </View>
      <Modal animationType="fade" statusBarTranslucent transparent visible onRequestClose={dismiss}>
        <View
          accessibilityLabel={copy.welcomeTitle}
          accessibilityViewIsModal
          style={styles.stage}
        >
          <Pressable
            accessibilityLabel={copy.dismiss}
            accessibilityRole="button"
            style={styles.blur}
            onPress={dismiss}
          />
          <View style={styles.card}>
            <View style={styles.skipRow}>
              <Pressable
                accessibilityLabel={copy.skip}
                accessibilityRole="button"
                style={styles.skipHit}
                onPress={dismiss}
              >
                <AppText style={styles.skip}>{copy.skip}</AppText>
              </Pressable>
            </View>

            <Animated.View accessibilityElementsHidden style={[styles.mark, wiggleStyle]}>
              <MaterialCommunityIcons
                color={colors.buttonPrimaryText}
                name="robot-outline"
                size={34}
              />
            </Animated.View>
            <AppText style={styles.title}>{current.title}</AppText>
            {current.body ? <AppText style={styles.body}>{current.body}</AppText> : null}
            {current.bullets ? (
              <View style={styles.bullets}>
                {current.bullets.map((bullet) => (
                  <View key={bullet.label} style={styles.bullet}>
                    <View style={styles.bulletIcon}>
                      <Ionicons color={colors.text} name={bullet.icon} size={16} />
                    </View>
                    <View style={styles.bulletLabel}>
                      <AppText style={styles.bulletText}>{bullet.label}</AppText>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

            <View style={styles.footer}>
              <View accessibilityLabel={copy.welcomeStepsA11y} style={styles.dots}>
                {steps.map((item, index) => (
                  <Pressable
                    key={item.id}
                    accessibilityLabel={getAssistantStepOf(index + 1, steps.length)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: index === step }}
                    style={styles.dotHit}
                    onPress={() => setStep(index)}
                  >
                    <View style={[styles.dot, index === step && styles.dotOn]} />
                  </Pressable>
                ))}
              </View>
              <View style={styles.actions}>
                {step > 0 ? (
                  <View style={styles.backCol}>
                    <Button
                      labelColor={colors.text}
                      title={copy.back}
                      variant="ghost"
                      onPress={() => setStep(step - 1)}
                    />
                  </View>
                ) : null}
                <View style={styles.nextCol}>
                  <Button
                    fullWidth
                    title={isLast ? copy.getStarted : copy.next}
                    variant="primary"
                    onPress={() => {
                      if (isLast) dismiss();
                      else setStep(step + 1);
                    }}
                  />
                </View>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
