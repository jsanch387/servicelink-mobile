import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { ASSISTANT_EMPTY_DETAIL, ASSISTANT_INTRO_NONE } from '../constants/assistantCopy';

/** Both due lists are empty. No zero-count cards. */
export function AssistantEmptyState() {
  const { colors } = useTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          alignItems: 'center',
          flexGrow: 1,
          justifyContent: 'center',
          paddingHorizontal: 24,
        },
        icon: {
          alignItems: 'center',
          height: 44,
          justifyContent: 'center',
          marginBottom: 16,
          width: 44,
        },
        title: {
          color: colors.text,
          fontSize: 17,
          fontWeight: '600',
          letterSpacing: -0.3,
          lineHeight: 22,
          textAlign: 'center',
        },
        detail: {
          color: colors.textMuted,
          fontSize: 15,
          letterSpacing: -0.2,
          lineHeight: 20,
          marginTop: 6,
          textAlign: 'center',
        },
      }),
    [colors],
  );

  return (
    <View style={styles.root}>
      <View style={styles.icon}>
        <MaterialCommunityIcons color={colors.text} name="robot-outline" size={40} />
      </View>
      <AppText style={styles.title}>{ASSISTANT_INTRO_NONE}</AppText>
      <AppText style={styles.detail}>{ASSISTANT_EMPTY_DETAIL}</AppText>
    </View>
  );
}
