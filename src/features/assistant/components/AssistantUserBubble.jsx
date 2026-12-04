import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui';
import { useTheme } from '../../../theme';

/** Right-aligned question. */
export function AssistantUserBubble({ text }) {
  const { colors } = useTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        bubble: {
          alignSelf: 'flex-end',
          backgroundColor: colors.buttonPrimaryBg,
          borderRadius: 18,
          maxWidth: '85%',
          paddingHorizontal: 14,
          paddingVertical: 10,
        },
        text: {
          color: colors.buttonPrimaryText,
          fontSize: 16,
          letterSpacing: -0.2,
          lineHeight: 22,
        },
      }),
    [colors],
  );

  return (
    <View style={styles.bubble}>
      <AppText style={styles.text}>{text}</AppText>
    </View>
  );
}
