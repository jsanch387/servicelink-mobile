import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui';
import { useTheme } from '../../../theme';

/**
 * Off shows the whole board. On limits the list and calendar to this login.
 *
 * @param {{ selected: boolean; onChange: (next: boolean) => void }} props
 */
export function AssignedToMeToggle({ selected, onChange }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        hit: {
          alignSelf: 'flex-start',
          minHeight: 44,
          justifyContent: 'center',
        },
        pill: {
          alignItems: 'center',
          backgroundColor: colors.cardSurface,
          borderColor: colors.cardBorder,
          borderRadius: 999,
          borderWidth: 1,
          flexDirection: 'row',
          justifyContent: 'center',
          minHeight: 32,
          paddingHorizontal: 12,
        },
        pillOn: {
          backgroundColor: colors.accent,
          borderColor: colors.accent,
        },
        pressed: {
          opacity: 0.75,
        },
        label: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '600',
          letterSpacing: -0.05,
        },
        labelOn: {
          color: colors.shell,
        },
      }),
    [colors],
  );

  return (
    <Pressable
      accessibilityLabel={t('bookings.assignedToMe')}
      accessibilityRole="switch"
      accessibilityState={{ checked: selected }}
      hitSlop={{ top: 6, bottom: 6 }}
      style={styles.hit}
      onPress={() => onChange(!selected)}
    >
      {({ pressed }) => (
        <View style={[styles.pill, selected && styles.pillOn, pressed && styles.pressed]}>
          <AppText style={[styles.label, selected && styles.labelOn]}>
            {t('bookings.assignedToMe')}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}
