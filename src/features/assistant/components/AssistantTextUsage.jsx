import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { AppText } from '../../../components/ui';
import { useTheme } from '../../../theme';

const RING_SIZE = 18;
const RING_STROKE = 2.5;

/**
 * Monthly Assistant count. Texts use `sent` from today or `GET /api/assistant/usage`.
 * Ask uses `used` from that same usage response's `chat` field.
 *
 * @param {{
 *   usage?: { sent?: number; used?: number; limit?: number; remaining?: number } | null;
 *   style?: object;
 *   variant?: 'text' | 'ring';
 *   unit?: 'text' | 'question';
 * }} props
 */
export function AssistantTextUsage({ usage, style, variant = 'text', unit = 'text' }) {
  const { colors } = useTheme();
  const spent = Number(usage?.sent ?? usage?.used);
  const limit = Number(usage?.limit);
  const remaining = Number(usage?.remaining);
  const visible =
    Number.isFinite(limit) && limit > 0 && (Number.isFinite(spent) || Number.isFinite(remaining));
  const left = Number.isFinite(remaining)
    ? Math.max(0, Math.floor(remaining))
    : Math.max(0, Math.floor(limit - (Number.isFinite(spent) ? spent : 0)));
  const used = visible ? Math.min(limit, Math.max(0, limit - left)) : 0;
  const singular = unit === 'question' ? 'question' : 'text';
  const plural = unit === 'question' ? 'questions' : 'texts';
  const label = !visible
    ? ''
    : left === 0
      ? `No ${plural} left this month`
      : left === 1
        ? `1 ${singular} left this month`
        : `${left} ${plural} left this month`;
  const radius = (RING_SIZE - RING_STROKE) / 2;
  const center = RING_SIZE / 2;
  const circumference = 2 * Math.PI * radius;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        label: {
          color: colors.textMuted,
          fontSize: 13,
          letterSpacing: -0.1,
          lineHeight: 18,
        },
        row: {
          alignItems: 'center',
          flexDirection: 'row',
        },
        ringCol: {
          alignItems: 'center',
          height: RING_SIZE,
          justifyContent: 'center',
          width: RING_SIZE,
        },
        captionCol: {
          justifyContent: 'center',
          marginLeft: 8,
        },
        caption: {
          color: colors.textMuted,
          fontSize: 13,
          includeFontPadding: false,
          letterSpacing: -0.1,
          lineHeight: RING_SIZE,
          textAlignVertical: 'center',
        },
      }),
    [colors],
  );

  if (!visible) return null;

  if (variant === 'ring') {
    return (
      <View accessibilityLabel={label} style={[styles.row, style]}>
        <View style={styles.ringCol}>
          <Svg height={RING_SIZE} width={RING_SIZE}>
            <Circle
              cx={center}
              cy={center}
              fill="none"
              r={radius}
              stroke={colors.border}
              strokeWidth={RING_STROKE}
            />
            <Circle
              cx={center}
              cy={center}
              fill="none"
              r={radius}
              stroke={colors.text}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={circumference * (1 - used / limit)}
              strokeLinecap="round"
              strokeWidth={RING_STROKE}
              transform={`rotate(-90 ${center} ${center})`}
            />
          </Svg>
        </View>
        <View style={styles.captionCol}>
          <AppText style={styles.caption}>{label}</AppText>
        </View>
      </View>
    );
  }

  return (
    <AppText accessibilityLabel={label} style={[styles.label, style]}>
      {label}
    </AppText>
  );
}
