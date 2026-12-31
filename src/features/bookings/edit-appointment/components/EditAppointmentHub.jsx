import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, SurfaceCard } from '../../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../../theme';

const ROW_PAD_H = 16;
const ICON_COL_W = 28;
const ICON_GAP = 12;

/**
 * @param {object} props
 * @param {string} props.title
 * @param {string} props.summary
 * @param {string} [props.summarySuffix]
 * @param {number} [props.summaryMaxLines]
 * @param {keyof typeof Ionicons.glyphMap} props.icon
 * @param {boolean} props.showDividerBelow
 * @param {() => void} props.onPress
 */
function EditHubRow({
  title,
  summary,
  summarySuffix = '',
  summaryMaxLines = 2,
  icon,
  showDividerBelow = true,
  onPress,
}) {
  const { colors } = useTheme();
  const dividerInsetLeft = ROW_PAD_H + ICON_COL_W + ICON_GAP;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          alignSelf: 'stretch',
          overflow: 'hidden',
          width: '100%',
        },
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          minHeight: 64,
          paddingHorizontal: ROW_PAD_H,
          paddingVertical: 12,
          width: '100%',
        },
        pressed: {
          backgroundColor: colors.buttonGhostPressed,
        },
        iconWrap: {
          alignItems: 'center',
          height: ICON_COL_W,
          justifyContent: 'center',
          marginRight: ICON_GAP,
          width: ICON_COL_W,
        },
        textCol: {
          flex: 1,
          gap: 3,
          justifyContent: 'center',
          minWidth: 0,
        },
        title: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        summary: {
          color: colors.textMuted,
          fontSize: 13,
          letterSpacing: -0.05,
          lineHeight: 18,
        },
        summaryRow: {
          alignItems: 'center',
          flexDirection: 'row',
          minWidth: 0,
          width: '100%',
        },
        summaryNameCol: {
          flexGrow: 0,
          flexShrink: 1,
          justifyContent: 'center',
          minWidth: 0,
          overflow: 'hidden',
        },
        summaryMoreCol: {
          flexGrow: 0,
          flexShrink: 0,
          justifyContent: 'center',
          marginLeft: 4,
        },
        summaryMore: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 11,
          fontWeight: '600',
          letterSpacing: 0.15,
          lineHeight: 16,
        },
        chevronCol: {
          alignItems: 'center',
          height: 22,
          justifyContent: 'center',
          marginLeft: 8,
          width: 22,
        },
        dividerRow: {
          flexDirection: 'row',
          paddingLeft: dividerInsetLeft,
          paddingRight: ROW_PAD_H,
        },
        hairline: {
          backgroundColor: colors.border,
          flex: 1,
          height: StyleSheet.hairlineWidth,
          opacity: 0.55,
        },
      }),
    [colors, dividerInsetLeft],
  );

  return (
    <View style={styles.root}>
      <Pressable
        accessibilityLabel={[title, summary, summarySuffix].filter(Boolean).join(', ')}
        accessibilityRole="button"
        onPress={onPress}
      >
        {({ pressed }) => (
          <View style={[styles.row, pressed && styles.pressed]}>
            <View style={styles.iconWrap}>
              <Ionicons color={colors.textMuted} name={icon} size={22} />
            </View>
            <View style={styles.textCol}>
              <AppText numberOfLines={1} style={styles.title}>
                {title}
              </AppText>
              {String(summary ?? '').trim() ? (
                <View style={styles.summaryRow}>
                  <View style={styles.summaryNameCol}>
                    <AppText
                      ellipsizeMode="tail"
                      numberOfLines={summaryMaxLines}
                      style={styles.summary}
                    >
                      {summary}
                    </AppText>
                  </View>
                  {String(summarySuffix ?? '').trim() ? (
                    <View style={styles.summaryMoreCol}>
                      <AppText style={styles.summaryMore}>{summarySuffix}</AppText>
                    </View>
                  ) : null}
                </View>
              ) : null}
            </View>
            <View style={styles.chevronCol}>
              <Ionicons color={colors.textMuted} name="chevron-forward" size={18} />
            </View>
          </View>
        )}
      </Pressable>
      {showDividerBelow ? (
        <View style={styles.dividerRow}>
          <View style={styles.hairline} />
        </View>
      ) : null}
    </View>
  );
}

/**
 * Edit hub — tap a section to jump straight to that wizard step.
 *
 * @param {object} props
 * @param {import('../utils/buildEditHubSections').EditHubSection[]} props.sections
 * @param {(step: number) => void} props.onOpenSection
 * @param {string} [props.heading]
 * @param {string} [props.subtext]
 * @param {import('react').ReactNode} [props.footer]
 */
export function EditAppointmentHub({ sections, onOpenSection, heading, subtext, footer = null }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const headingText = heading ?? t('bookings.edit.whatToChange');
  const subtextText = subtext ?? t('bookings.edit.tapSection');

  const styles = useMemo(
    () =>
      StyleSheet.create({
        section: {
          rowGap: 12,
        },
        header: {
          gap: 4,
          paddingBottom: 4,
          paddingTop: 4,
        },
        heading: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 20,
          fontWeight: '600',
          letterSpacing: -0.35,
          lineHeight: 24,
        },
        subtext: {
          color: colors.textMuted,
          fontSize: 12,
          fontWeight: '400',
          letterSpacing: -0.05,
          lineHeight: 16,
        },
        card: {
          overflow: 'hidden',
        },
        footer: {
          paddingTop: 4,
        },
      }),
    [colors],
  );

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <AppText style={styles.heading}>{headingText}</AppText>
        {subtextText ? <AppText style={styles.subtext}>{subtextText}</AppText> : null}
      </View>
      <SurfaceCard outlined padding="none" style={styles.card}>
        {sections.map((section, index) => (
          <EditHubRow
            icon={section.icon}
            key={section.id}
            showDividerBelow={index < sections.length - 1}
            summary={section.summary}
            summaryMaxLines={section.summaryMaxLines ?? 2}
            summarySuffix={section.summarySuffix}
            title={section.title}
            onPress={() => onOpenSection(section.step)}
          />
        ))}
      </SurfaceCard>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </View>
  );
}
