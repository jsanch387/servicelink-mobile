import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { AppText } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { ASSISTANT_REVIEW_LINK } from '../utils/assistantPrepare';

/**
 * Read-only customer text. `[review link]` stays muted until the server fills it in.
 *
 * @param {{ message: string }} props
 */
export function AssistantFixedMessage({ message }) {
  const { colors } = useTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        body: {
          color: colors.text,
          fontSize: 16,
          letterSpacing: -0.2,
          lineHeight: 22,
        },
        placeholder: {
          color: colors.textMuted,
        },
      }),
    [colors],
  );

  const parts = message.split(ASSISTANT_REVIEW_LINK);
  if (parts.length === 1) {
    return <AppText style={styles.body}>{message}</AppText>;
  }

  return (
    <AppText style={styles.body}>
      {parts.map((part, index) => (
        <AppText key={`${index}-${part.slice(0, 8)}`} style={styles.body}>
          {part}
          {index < parts.length - 1 ? (
            <AppText style={styles.placeholder}>{ASSISTANT_REVIEW_LINK}</AppText>
          ) : null}
        </AppText>
      ))}
    </AppText>
  );
}
