import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { PlanDetailPrices } from './PlanDetailPrices';
import { PlanSubscribersSummary } from './PlanSubscribersSummary';

const DESCRIPTION_COLLAPSE_CHARS = 180;
const BULLET_PREFIX = /^[•\-\*]\s+(.*)$/;

/**
 * Owners enter line breaks + bullet lines (`• item`) in the plan description.
 * @param {string} text
 * @returns {Array<{ type: 'paragraph' | 'bullet' | 'blank', text?: string }>}
 */
function parseDescriptionBlocks(text) {
  return String(text ?? '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((raw) => {
      const line = raw.trimEnd();
      if (line.trim() === '') return { type: 'blank' };
      const trimmed = line.trim();
      const match = trimmed.match(BULLET_PREFIX);
      if (match) return { type: 'bullet', text: match[1].trim() };
      if (trimmed.startsWith('•')) {
        return { type: 'bullet', text: trimmed.slice(1).trim() };
      }
      return { type: 'paragraph', text: line };
    });
}

/**
 * @param {Array<{ type: string, text?: string }>} blocks
 * @param {number} maxChars
 */
function takeDescriptionBlocks(blocks, maxChars) {
  const out = [];
  let used = 0;
  for (const block of blocks) {
    if (block.type === 'blank') {
      if (out.length === 0) continue;
      out.push(block);
      continue;
    }
    const len = String(block.text ?? '').length;
    if (used > 0 && used + len > maxChars) break;
    out.push(block);
    used += len;
    if (used >= maxChars) break;
  }
  return out;
}

/**
 * Plan detail — name, description, prices, subscribers, delete.
 *
 * @param {object} props
 * @param {object} props.plan
 * @param {number} [props.activeSubscriberCount]
 * @param {number} [props.canceledSubscriberCount]
 * @param {() => void} props.onOpenSubscribers
 * @param {() => void} props.onDelete
 * @param {boolean} [props.deleting]
 */
export function PlanDetailBody({
  plan,
  activeSubscriberCount = 0,
  canceledSubscriberCount = 0,
  onOpenSubscribers,
  onDelete,
  deleting = false,
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const description = String(plan?.description ?? '').trim();
  const descriptionBlocks = useMemo(() => parseDescriptionBlocks(description), [description]);
  const [descExpanded, setDescExpanded] = useState(false);
  const descTruncatable = description.length > DESCRIPTION_COLLAPSE_CHARS;
  const visibleDescriptionBlocks = useMemo(() => {
    if (!descTruncatable || descExpanded) return descriptionBlocks;
    return takeDescriptionBlocks(descriptionBlocks, DESCRIPTION_COLLAPSE_CHARS);
  }, [descriptionBlocks, descExpanded, descTruncatable]);

  useEffect(() => {
    setDescExpanded(false);
  }, [description]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          flexGrow: 1,
          gap: 28,
        },
        name: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 28,
          fontWeight: '700',
          letterSpacing: -0.6,
          lineHeight: 34,
        },
        description: {
          gap: 6,
          marginTop: 12,
        },
        paragraph: {
          color: colors.textSecondary,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 16,
          fontWeight: '500',
          letterSpacing: -0.2,
          lineHeight: 23,
        },
        blank: {
          height: 8,
        },
        bulletRow: {
          alignItems: 'flex-start',
          flexDirection: 'row',
          gap: 10,
          width: '100%',
        },
        bulletMarkCol: {
          alignItems: 'center',
          paddingTop: 9,
          width: 8,
        },
        bulletMark: {
          backgroundColor: colors.textSecondary,
          borderRadius: 2,
          height: 5,
          width: 5,
        },
        bulletTextCol: {
          flex: 1,
          minWidth: 0,
        },
        more: {
          alignSelf: 'flex-start',
          marginTop: 4,
          minHeight: 32,
          justifyContent: 'center',
        },
        moreText: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 15,
          fontWeight: '600',
        },
        sectionLabel: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 14,
          fontWeight: '500',
          letterSpacing: -0.1,
          marginBottom: 8,
        },
        deleteWrap: {
          marginTop: 'auto',
          paddingTop: 8,
        },
        deleteHit: {
          alignItems: 'center',
          alignSelf: 'center',
          justifyContent: 'center',
          minHeight: 44,
          paddingHorizontal: 16,
        },
        delete: {
          color: colors.danger,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
      }),
    [colors],
  );

  return (
    <View style={styles.root}>
      <View>
        <AppText style={styles.name}>
          {plan?.name || t('subscriptions.fallbackName', { defaultValue: 'Subscription' })}
        </AppText>
        {description ? (
          <View style={styles.description}>
            {visibleDescriptionBlocks.map((block, index) => {
              if (block.type === 'blank') {
                return <View key={`blank-${index}`} style={styles.blank} />;
              }
              if (block.type === 'bullet') {
                return (
                  <View key={`bullet-${index}`} style={styles.bulletRow}>
                    <View style={styles.bulletMarkCol}>
                      <View style={styles.bulletMark} />
                    </View>
                    <View style={styles.bulletTextCol}>
                      <AppText style={styles.paragraph}>{block.text}</AppText>
                    </View>
                  </View>
                );
              }
              return (
                <AppText key={`p-${index}`} style={styles.paragraph}>
                  {block.text}
                </AppText>
              );
            })}
            {descTruncatable ? (
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                style={styles.more}
                onPress={() => setDescExpanded((open) => !open)}
              >
                <AppText style={styles.moreText}>
                  {descExpanded
                    ? t('subscriptions.less', { defaultValue: 'Less' })
                    : t('subscriptions.more', { defaultValue: 'More' })}
                </AppText>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>

      <View>
        <AppText style={styles.sectionLabel}>
          {t('subscriptions.priceOptions', { defaultValue: 'Price options' })}
        </AppText>
        <PlanDetailPrices plan={plan} />
      </View>

      <PlanSubscribersSummary
        activeCount={activeSubscriberCount}
        canceledCount={canceledSubscriberCount}
        onPress={onOpenSubscribers}
      />

      <View style={styles.deleteWrap}>
        <Pressable
          accessibilityLabel={t('subscriptions.deleteSubscription', {
            defaultValue: 'Delete subscription',
          })}
          accessibilityRole="button"
          accessibilityState={{ busy: deleting, disabled: deleting }}
          disabled={deleting}
          style={styles.deleteHit}
          onPress={onDelete}
        >
          {({ pressed }) =>
            deleting ? (
              <ActivityIndicator color={colors.danger} />
            ) : (
              <AppText style={[styles.delete, pressed && { opacity: 0.6 }]}>
                {t('subscriptions.deleteSubscription', { defaultValue: 'Delete subscription' })}
              </AppText>
            )
          }
        </Pressable>
      </View>
    </View>
  );
}
