import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { getAssistantCopy } from '../constants/assistantCopy';

const BAR_HEIGHT = 52;

/** Capsule that opens chat. A filled button, same language as the other actions. */
export function AssistantAskButton({ onPress }) {
  const { colors } = useTheme();
  useTranslation();
  const copy = getAssistantCopy();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        face: {
          alignItems: 'center',
          backgroundColor: colors.buttonPrimaryBg,
          borderRadius: BAR_HEIGHT / 2,
          justifyContent: 'center',
          minHeight: BAR_HEIGHT,
          paddingHorizontal: 20,
          width: '100%',
        },
        pressed: {
          backgroundColor: colors.buttonPrimaryBgPressed,
        },
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'center',
          maxWidth: '100%',
        },
        iconCol: {
          alignItems: 'center',
          height: 22,
          justifyContent: 'center',
          marginRight: 8,
          width: 22,
        },
        labelCol: {
          flexShrink: 1,
          justifyContent: 'center',
          minWidth: 0,
        },
        label: {
          color: colors.buttonPrimaryText,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
      }),
    [colors],
  );

  return (
    <Pressable
      accessibilityLabel={copy.askLabel}
      accessibilityRole="button"
      onPress={onPress}
    >
      {({ pressed }) => (
        <View style={[styles.face, pressed && styles.pressed]}>
          <View style={styles.row}>
            <View style={styles.iconCol}>
              <Ionicons color={colors.buttonPrimaryText} name="chatbubble-outline" size={18} />
            </View>
            <View style={styles.labelCol}>
              <AppText numberOfLines={1} style={styles.label}>
                {copy.askLabel}
              </AppText>
            </View>
          </View>
        </View>
      )}
    </Pressable>
  );
}
