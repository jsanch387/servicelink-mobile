import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui';
import { useTheme } from '../../../theme';

const CHECK_W = 26;

/**
 * One person the assistant would message. Tap to include or leave them out.
 */
export function AssistantRecipientRow({
  name,
  visitDate = '',
  selected,
  disabled = false,
  onPress,
  showDivider = false,
}) {
  const { colors } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        pressed: {
          backgroundColor: colors.buttonGhostPressed,
        },
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          minHeight: 52,
          paddingHorizontal: 16,
          paddingVertical: 12,
          width: '100%',
        },
        nameCol: {
          flex: 1,
          justifyContent: 'center',
          minWidth: 0,
        },
        name: {
          color: selected ? colors.text : colors.textMuted,
          fontSize: 16,
          letterSpacing: -0.2,
        },
        visitDate: {
          color: colors.textMuted,
          fontSize: 13,
          letterSpacing: -0.1,
          lineHeight: 18,
          marginTop: 2,
        },
        checkCol: {
          alignItems: 'center',
          height: CHECK_W,
          justifyContent: 'center',
          marginLeft: 12,
          width: CHECK_W,
        },
        divider: {
          backgroundColor: colors.border,
          height: StyleSheet.hairlineWidth,
          marginLeft: 16,
        },
      }),
    [colors, selected],
  );

  return (
    <View>
      <Pressable
        accessibilityLabel={name}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: selected }}
        disabled={disabled}
        onPress={onPress}
      >
        {({ pressed }) => (
          <View style={[styles.row, pressed && styles.pressed]}>
            <View style={styles.nameCol}>
              <AppText numberOfLines={1} style={styles.name}>
                {name}
              </AppText>
              {visitDate ? (
                <AppText numberOfLines={1} style={styles.visitDate}>
                  {visitDate}
                </AppText>
              ) : null}
            </View>
            <View style={styles.checkCol}>
              <Ionicons
                color={selected ? colors.text : colors.textMuted}
                name={selected ? 'checkmark-circle' : 'ellipse-outline'}
                size={22}
              />
            </View>
          </View>
        )}
      </Pressable>
      {showDivider ? <View style={styles.divider} /> : null}
    </View>
  );
}
