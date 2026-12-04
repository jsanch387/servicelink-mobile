import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, SurfaceCard } from '../../../components/ui';
import { useTheme } from '../../../theme';
import {
  REVIEWS_EMPTY_KNOWLEDGE_LEAD,
  REVIEWS_EMPTY_KNOWLEDGE_TITLE,
  REVIEWS_HOW_IT_WORKS_ITEMS,
} from '../constants/reviewsHowItWorksCopy';

/** Empty reviews inbox: a short explanation of how reviews are collected. */
export function ReviewsEmptyKnowledge() {
  const { colors } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          gap: 24,
        },
        hero: {
          alignItems: 'center',
          alignSelf: 'stretch',
          paddingTop: 12,
        },
        iconRing: {
          alignItems: 'center',
          backgroundColor: colors.shellElevated,
          borderColor: colors.border,
          borderRadius: 28,
          borderWidth: 1,
          height: 56,
          justifyContent: 'center',
          marginBottom: 16,
          width: 56,
        },
        title: {
          color: colors.text,
          fontSize: 22,
          fontWeight: '700',
          letterSpacing: -0.4,
          textAlign: 'center',
        },
        lead: {
          alignSelf: 'stretch',
          color: colors.textMuted,
          fontSize: 15,
          fontWeight: '500',
          lineHeight: 22,
          marginTop: 8,
          textAlign: 'center',
        },
        steps: {
          overflow: 'hidden',
        },
        row: {
          alignItems: 'flex-start',
          flexDirection: 'row',
          gap: 12,
          paddingHorizontal: 16,
          paddingVertical: 12,
        },
        rowDivider: {
          backgroundColor: colors.border,
          height: StyleSheet.hairlineWidth,
          marginLeft: 48,
        },
        iconWrap: {
          alignItems: 'center',
          height: 20,
          justifyContent: 'center',
          marginTop: 1,
          width: 20,
        },
        rowText: {
          flex: 1,
          minWidth: 0,
        },
        rowTitle: {
          color: colors.text,
          fontSize: 15,
          fontWeight: '600',
          letterSpacing: -0.2,
          lineHeight: 20,
        },
        rowBody: {
          color: colors.textMuted,
          fontSize: 14,
          fontWeight: '500',
          lineHeight: 20,
          marginTop: 2,
        },
      }),
    [colors],
  );

  return (
    <View style={styles.root}>
      <View style={styles.hero}>
        <View accessibilityElementsHidden importantForAccessibility="no" style={styles.iconRing}>
          <Ionicons color={colors.textSecondary} name="star-outline" size={26} />
        </View>
        <AppText accessibilityRole="header" style={styles.title}>
          {REVIEWS_EMPTY_KNOWLEDGE_TITLE}
        </AppText>
        <AppText style={styles.lead}>{REVIEWS_EMPTY_KNOWLEDGE_LEAD}</AppText>
      </View>

      <SurfaceCard padding="none" style={styles.steps}>
        {REVIEWS_HOW_IT_WORKS_ITEMS.map((item, index) => (
          <View key={item.title}>
            {index > 0 ? <View style={styles.rowDivider} /> : null}
            <View style={styles.row}>
              <View style={styles.iconWrap}>
                <Ionicons color={colors.textSecondary} name={item.icon} size={18} />
              </View>
              <View style={styles.rowText}>
                <AppText style={styles.rowTitle}>{item.title}</AppText>
                <AppText style={styles.rowBody}>{item.body}</AppText>
              </View>
            </View>
          </View>
        ))}
      </SurfaceCard>
    </View>
  );
}
