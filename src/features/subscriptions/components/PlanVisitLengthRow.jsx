import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { formatVisitLengthLabel } from '../utils/planFormDraft';

/**
 * Visit length as one row: label on the left, length and chevron on the right.
 *
 * @param {object} props
 * @param {string} props.value
 * @param {() => void} props.onPress
 * @param {boolean} [props.embedded] Row only. The parent card draws the outline.
 */
export function PlanVisitLengthRow({ value, onPress, embedded = false }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const label = formatVisitLengthLabel(value);
  const visitLength = t('subscriptions.visitLength', { defaultValue: 'Visit length' });

  const styles = useMemo(
    () =>
      StyleSheet.create({
        shell: {
          backgroundColor: embedded ? 'transparent' : colors.inputBg,
          borderColor: embedded ? 'transparent' : colors.inputBorder,
          borderRadius: embedded ? 0 : 14,
          borderWidth: embedded ? 0 : 1,
          width: '100%',
        },
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 12,
          minHeight: 56,
          paddingHorizontal: 16,
          width: '100%',
        },
        pressed: {
          opacity: 0.72,
        },
        labelCol: {
          flex: 1,
          justifyContent: 'center',
          minWidth: 0,
        },
        label: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 16,
          fontWeight: '500',
          letterSpacing: -0.2,
        },
        valueCol: {
          alignItems: 'flex-end',
          justifyContent: 'center',
          maxWidth: '46%',
        },
        value: {
          color: colors.textSecondary,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 16,
          fontWeight: '500',
          letterSpacing: -0.2,
        },
        chevronCol: {
          alignItems: 'center',
          height: 22,
          justifyContent: 'center',
          width: 22,
        },
      }),
    [colors, embedded],
  );

  return (
    <View style={styles.shell}>
      <Pressable
        accessibilityLabel={`${visitLength}, ${label}`}
        accessibilityRole="button"
        onPress={onPress}
      >
        {({ pressed }) => (
          <View style={[styles.row, pressed && styles.pressed]}>
            <View style={styles.labelCol}>
              <AppText numberOfLines={1} style={styles.label}>
                {visitLength}
              </AppText>
            </View>
            <View style={styles.valueCol}>
              <AppText numberOfLines={1} style={styles.value}>
                {label}
              </AppText>
            </View>
            <View style={styles.chevronCol}>
              <Ionicons color={colors.textMuted} name="chevron-down" size={16} />
            </View>
          </View>
        )}
      </Pressable>
    </View>
  );
}
