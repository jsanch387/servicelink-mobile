import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { parseAssistantInline, parseAssistantReply } from '../utils/assistantReplyMarkdown';

/**
 * Flat assistant reply. Same light markdown as web, without a chat bubble.
 * @param {{ text: string }} props
 */
export function AssistantReplyText({ text }) {
  const { colors } = useTheme();
  const blocks = useMemo(() => parseAssistantReply(text), [text]);
  const styles = useMemo(
    () =>
      StyleSheet.create({
        block: { marginTop: 12 },
        body: {
          color: colors.text,
          fontSize: 16,
          letterSpacing: -0.2,
          lineHeight: 22,
        },
        strong: { fontWeight: '700' },
        listRow: {
          alignItems: 'flex-start',
          flexDirection: 'row',
          marginTop: 6,
        },
        markerCol: { width: 22 },
        itemCol: { flex: 1, minWidth: 0 },
      }),
    [colors],
  );

  if (blocks.length === 0) return null;

  return (
    <View accessibilityLabel="Assistant reply">
      {blocks.map((block, index) => (
        <View key={`${block.type}-${index}`} style={index > 0 ? styles.block : null}>
          {block.type === 'bullets' || block.type === 'numbered' ? (
            block.items.map((item, itemIndex) => (
              <View key={`${index}-${itemIndex}`} style={styles.listRow}>
                <View style={styles.markerCol}>
                  <AppText style={styles.body}>
                    {block.type === 'numbered' ? `${itemIndex + 1}.` : '•'}
                  </AppText>
                </View>
                <View style={styles.itemCol}>
                  <InlineText styles={styles} text={item} />
                </View>
              </View>
            ))
          ) : (
            <InlineText strong={block.type === 'heading'} styles={styles} text={block.text} />
          )}
        </View>
      ))}
    </View>
  );
}

function InlineText({ text, styles, strong = false }) {
  const parts = parseAssistantInline(text);
  return (
    <AppText style={styles.body}>
      {parts.map((part, index) => (
        <AppText
          key={`${part.type}-${index}`}
          style={[styles.body, (strong || part.type === 'strong') && styles.strong]}
        >
          {part.text}
        </AppText>
      ))}
    </AppText>
  );
}
