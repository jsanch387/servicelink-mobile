import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { getAssistantCopy } from '../constants/assistantCopy';

const DOT_COUNT = 3;
const HOP = 4;
const HOP_UP = 160;
const HOP_DOWN = 200;
const STAGGER = 180;
const DROP = 3;
const FADE = { duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true };

function ThinkingDot({ color, index, reduceMotion }) {
  const hop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) {
      hop.setValue(0);
      return undefined;
    }
    const lead = index * STAGGER;
    const tail = (DOT_COUNT - index) * STAGGER;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(lead),
        Animated.timing(hop, {
          toValue: -HOP,
          duration: HOP_UP,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(hop, {
          toValue: 0,
          duration: HOP_DOWN,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.delay(tail),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [hop, index, reduceMotion]);

  return (
    <View style={styles.dotSlot}>
      <Animated.View
        style={[
          styles.dot,
          {
            backgroundColor: color,
            transform: [{ translateY: DROP }, { translateY: hop }],
          },
        ]}
      />
    </View>
  );
}

export function AssistantThinkingRow() {
  const { colors } = useTheme();
  useTranslation();
  const copy = getAssistantCopy();
  const [reduceMotion, setReduceMotion] = useState(false);
  const wordOpacity = useRef(new Animated.Value(0.4)).current;
  const styles = useMemo(
    () =>
      StyleSheet.create({
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          overflow: 'visible',
        },
        text: {
          color: colors.text,
          fontSize: 16,
          letterSpacing: -0.2,
          lineHeight: 22,
        },
        dots: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 4,
          marginLeft: 8,
          overflow: 'visible',
        },
      }),
    [colors],
  );

  useEffect(() => {
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (!cancelled) setReduceMotion(Boolean(enabled));
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      setReduceMotion(Boolean(enabled));
    });
    return () => {
      cancelled = true;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      wordOpacity.setValue(0.7);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(wordOpacity, { ...FADE, toValue: 1 }),
        Animated.timing(wordOpacity, { ...FADE, toValue: 0.4 }),
      ]),
      { resetBeforeIteration: false },
    );
    loop.start();
    return () => loop.stop();
  }, [reduceMotion, wordOpacity]);

  return (
    <View accessibilityLabel={copy.chatThinking} accessibilityRole="text" style={styles.row}>
      <Animated.View style={{ opacity: wordOpacity }}>
        <AppText style={styles.text}>{copy.thinkingWord}</AppText>
      </Animated.View>
      <View style={styles.dots}>
        {Array.from({ length: DOT_COUNT }, (_, index) => (
          <ThinkingDot
            key={index}
            color={colors.textMuted}
            index={index}
            reduceMotion={reduceMotion}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dotSlot: {
    alignItems: 'center',
    height: 22,
    justifyContent: 'center',
    overflow: 'visible',
    width: 4,
  },
  dot: {
    borderRadius: 2,
    height: 4,
    width: 4,
  },
});
