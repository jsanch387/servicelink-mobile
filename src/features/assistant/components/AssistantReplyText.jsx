import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { getAssistantCopy } from '../constants/assistantCopy';
import { parseAssistantInline, parseAssistantReply } from '../utils/assistantReplyMarkdown';

/**
 * Flat assistant reply. Same light markdown as web, without a chat bubble.
 * @param {{ text: string }} props
 */
export function AssistantReplyText({ text }) {
  const { colors } = useTheme();
  useTranslation();
  const copy = getAssistantCopy();
  const blocks = useMemo(() => parseAssistantReply(text), [text]);
  const styles = useMemo(
    () =>
      StyleSheet.create({
        beforeHeading: { marginTop: 24 },
        afterHeading: { marginTop: 8 },
        block: { marginTop: 12 },
        body: {
          color: colors.text,
          fontSize: 16,
          letterSpacing: -0.2,
          lineHeight: 22,
        },
        heading: {
          color: colors.text,
          fontSize: 18,
          fontWeight: '600',
          letterSpacing: -0.3,
          lineHeight: 24,
        },
        strong: { fontWeight: '700' },
        list: { gap: 8 },
        listRow: {
          alignItems: 'flex-start',
          flexDirection: 'row',
          width: '100%',
        },
        markerCol: { width: 26 },
        marker: {
          color: colors.textMuted,
          fontSize: 16,
          lineHeight: 22,
        },
        itemCol: { flex: 1, minWidth: 0 },
      }),
    [colors],
  );

  if (blocks.length === 0) return null;

  return (
    <View accessibilityLabel={copy.replyA11y}>
      {blocks.map((block, index) => (
        <View key={`${block.type}-${index}`} style={blockSpacer(styles, blocks, index)}>
          {block.type === 'bullets' || block.type === 'numbered' ? (
            <View style={styles.list}>
              {block.items.map((item, itemIndex) => (
                <View key={`${index}-${itemIndex}`} style={styles.listRow}>
                  <View style={styles.markerCol}>
                    <AppText style={styles.marker}>
                      {block.type === 'numbered' ? `${itemIndex + 1}.` : '•'}
                    </AppText>
                  </View>
                  <View style={styles.itemCol}>
                    <InlineText styles={styles} text={item} />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <InlineText
              styles={styles}
              text={block.text}
              tone={block.type === 'heading' ? 'heading' : 'body'}
            />
          )}
        </View>
      ))}
    </View>
  );
}

/**
 * @param {{ beforeHeading: object; afterHeading: object; block: object }} styles
 * @param {Array<{ type: string }>} blocks
 * @param {number} index
 */
function blockSpacer(styles, blocks, index) {
  if (index === 0) return null;
  if (blocks[index].type === 'heading') return styles.beforeHeading;
  if (blocks[index - 1].type === 'heading') return styles.afterHeading;
  return styles.block;
}

function InlineText({ text, styles, tone = 'body' }) {
  const parts = parseAssistantInline(text);
  const base = tone === 'heading' ? styles.heading : styles.body;
  return (
    <AppText style={base}>
      {parts.map((part, index) => (
        <AppText
          key={`${part.type}-${index}`}
          style={[base, (tone === 'heading' || part.type === 'strong') && styles.strong]}
        >
          {part.text}
        </AppText>
      ))}
    </AppText>
  );
}
