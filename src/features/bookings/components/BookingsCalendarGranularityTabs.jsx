import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { BOOKINGS_CALENDAR_GRANULARITY_OPTIONS, BOOKINGS_LIST_SCREEN_PADDING } from '../constants';

const TRACK_PAD = 3;
const SEGMENT_HEIGHT = 30;
const TRACK_HEIGHT = TRACK_PAD * 2 + SEGMENT_HEIGHT;
const SEGMENT_RADIUS = SEGMENT_HEIGHT / 2;

const ACTIVE_FG = '#000000';
const ACTIVE_BG = '#ffffff';

/**
 * Compact pill toggle. Calendar uses Day · Week · Month. The list uses the same control
 * for Upcoming · Past · Canceled.
 *
 * @param {object} props
 * @param {string} props.value
 * @param {(id: string) => void} props.onChange
 * @param {{ id: string, labelKey: string }[]} [props.options]
 * @param {(option: { id: string, labelKey: string }, label: string) => string} [props.accessibilityLabelFor]
 */
export function BookingsCalendarGranularityTabs({
  value,
  onChange,
  options = BOOKINGS_CALENDAR_GRANULARITY_OPTIONS,
  accessibilityLabelFor,
}) {
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: {
          paddingBottom: 8,
          paddingHorizontal: BOOKINGS_LIST_SCREEN_PADDING,
          paddingTop: 8,
        },
        track: {
          alignItems: 'center',
          backgroundColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.42)',
          borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)',
          borderRadius: TRACK_HEIGHT / 2,
          borderWidth: StyleSheet.hairlineWidth,
          flexDirection: 'row',
          height: TRACK_HEIGHT,
          padding: TRACK_PAD,
          ...Platform.select({
            ios: {
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 3 },
              shadowOpacity: isDark ? 0.28 : 0.08,
              shadowRadius: 8,
            },
          }),
        },
        segmentSlot: {
          alignItems: 'center',
          flex: 1,
          height: SEGMENT_HEIGHT,
          justifyContent: 'center',
        },
        selectedFill: {
          backgroundColor: ACTIVE_BG,
          borderRadius: SEGMENT_RADIUS,
          bottom: 0,
          left: 0,
          position: 'absolute',
          right: 0,
          top: 0,
        },
        segment: {
          alignItems: 'center',
          height: SEGMENT_HEIGHT,
          justifyContent: 'center',
          paddingHorizontal: 8,
        },
        label: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '600',
          letterSpacing: -0.15,
        },
        labelOn: {
          color: ACTIVE_FG,
        },
      }),
    [colors, isDark],
  );

  return (
    <View accessibilityRole="tablist" style={styles.wrap}>
      <View style={styles.track}>
        {options.map((opt) => {
          const selected = opt.id === value;
          const label = t(opt.labelKey);
          return (
            <View key={opt.id} style={styles.segmentSlot}>
              {selected ? <View pointerEvents="none" style={styles.selectedFill} /> : null}
              <Pressable
                accessibilityLabel={
                  accessibilityLabelFor
                    ? accessibilityLabelFor(opt, label)
                    : t('bookings.calendarA11y', { label })
                }
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                android_ripple={{ color: 'transparent' }}
                onPress={() => onChange(opt.id)}
              >
                {({ pressed }) => (
                  <View style={[styles.segment, pressed && { opacity: 0.88 }]}>
                    <AppText numberOfLines={1} style={[styles.label, selected && styles.labelOn]}>
                      {label}
                    </AppText>
                  </View>
                )}
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}
