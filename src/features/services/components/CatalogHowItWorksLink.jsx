import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui';
import { useTheme } from '../../../theme';

/**
 * @param {{ label: string; onPress: () => void; accessibilityHint?: string }} props
 */
export function CatalogHowItWorksLink({ label, onPress, accessibilityHint }) {
  const { colors } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        press: {
          backgroundColor: colors.shellElevated,
          borderColor: colors.border,
          borderRadius: 10,
          borderWidth: 1,
          marginBottom: 10,
        },
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 8,
          paddingHorizontal: 10,
          paddingVertical: 8,
          width: '100%',
        },
        iconCol: {
          alignItems: 'center',
          justifyContent: 'center',
          width: 16,
        },
        labelCol: {
          flex: 1,
          justifyContent: 'center',
          minWidth: 0,
        },
        label: {
          color: colors.textSecondary,
          fontSize: 13,
          fontWeight: '600',
          letterSpacing: -0.1,
        },
        chevronCol: {
          alignItems: 'center',
          justifyContent: 'center',
          width: 14,
        },
      }),
    [colors],
  );

  return (
    <Pressable
      accessibilityHint={accessibilityHint}
      accessibilityRole="button"
      onPress={onPress}
      style={styles.press}
    >
      <View style={styles.row}>
        <View style={styles.iconCol}>
          <Ionicons color={colors.textMuted} name="information-circle-outline" size={16} />
        </View>
        <View style={styles.labelCol}>
          <AppText style={styles.label}>{label}</AppText>
        </View>
        <View style={styles.chevronCol}>
          <Ionicons color={colors.textMuted} name="chevron-forward" size={14} />
        </View>
      </View>
    </Pressable>
  );
}
