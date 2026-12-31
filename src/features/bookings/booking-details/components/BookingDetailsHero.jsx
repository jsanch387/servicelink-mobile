import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../../components/ui';
import { useTheme } from '../../../../theme';
import { getBookingStatusVisualKind } from '../../utils/bookingStatusVisual';

const PILL = {
  success: {
    dark: { bg: 'rgba(52, 199, 89, 0.16)', text: '#3ddc84', dot: '#34c759' },
    light: { bg: 'rgba(22, 163, 74, 0.12)', text: '#15803d', dot: '#16a34a' },
  },
  danger: {
    dark: { bg: 'rgba(248, 113, 113, 0.16)', text: '#fca5a5', dot: '#f87171' },
    light: { bg: 'rgba(220, 38, 38, 0.12)', text: '#b91c1c', dot: '#dc2626' },
  },
  neutral: {
    dark: { bg: 'rgba(255, 255, 255, 0.08)', text: '#d4d4d4', dot: '#a3a3a3' },
    light: { bg: 'rgba(10, 10, 10, 0.06)', text: '#404040', dot: '#737373' },
  },
  requested: {
    dark: { bg: 'rgba(245, 184, 61, 0.16)', text: '#F5B83D', dot: '#F5B83D' },
    light: { bg: 'rgba(245, 184, 61, 0.16)', text: '#F5B83D', dot: '#F5B83D' },
  },
};

/**
 * @param {'refunded' | 'refundPending' | 'refundFailed' | 'kept' | null | undefined} outcome
 * @param {(key: string) => string} t
 * @returns {{ label: string, tone: 'success' | 'danger' | 'neutral' | 'requested' } | null}
 */
function cancelOutcomePill(outcome, t) {
  if (outcome === 'kept') {
    return { label: t('bookings.depositKept'), tone: 'neutral' };
  }
  if (outcome === 'refundFailed') {
    return { label: t('bookings.depositRefundFailed'), tone: 'danger' };
  }
  if (outcome === 'refundPending') {
    return { label: t('bookings.depositRefundPending'), tone: 'requested' };
  }
  if (outcome === 'refunded') {
    return { label: t('bookings.depositRefunded'), tone: 'success' };
  }
  return null;
}

/**
 * @param {string | null | undefined} status
 * @returns {{ label: string, tone: 'success' | 'danger' | 'neutral' | 'requested', icon?: 'time-outline' }}
 */
function statusPill(status, t, depositDue) {
  const raw = String(status ?? '').trim();
  const kind = getBookingStatusVisualKind(status);
  if (kind === 'cancelled') {
    return { label: t('bookings.statusCanceled'), tone: 'danger' };
  }
  if (kind === 'completed') {
    return { label: t('bookings.statusCompleted'), tone: 'success' };
  }
  if (kind === 'requested') {
    return { label: t('bookings.statusRequested'), tone: 'requested', icon: 'time-outline' };
  }
  if (depositDue) {
    return { label: t('bookings.depositDue'), tone: 'requested', icon: 'time-outline' };
  }
  const lower = raw.toLowerCase();
  if (lower === 'confirmed' || !raw) {
    return { label: t('bookings.statusConfirmed'), tone: 'success' };
  }
  return {
    label: raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase(),
    tone: 'neutral',
  };
}

/**
 * Date headline, status pill, and time · duration line.
 *
 * @param {object} props
 * @param {string} props.date
 * @param {string} [props.subtitle]
 * @param {string} [props.status]
 * @param {boolean} [props.depositDue]
 * @param {'refunded' | 'refundPending' | 'refundFailed' | 'kept' | null} [props.cancelOutcome]
 * @param {boolean} [props.showStatus] Hide the status pill on drafts, such as create-appointment review.
 */
export function BookingDetailsHero({
  date,
  subtitle = '',
  status,
  depositDue = false,
  cancelOutcome = null,
  showStatus = true,
}) {
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();
  const pill = statusPill(status, t, depositDue);
  const outcomePill = cancelOutcomePill(cancelOutcome, t);
  const tone = PILL[pill.tone][isDark ? 'dark' : 'light'];
  const subtitleText = String(subtitle ?? '').trim();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        titleRow: {
          alignItems: 'center',
          flexDirection: 'row',
          width: '100%',
        },
        titleCol: {
          flex: 1,
          justifyContent: 'center',
          minWidth: 0,
        },
        date: {
          color: colors.text,
          fontSize: 28,
          fontWeight: '700',
          letterSpacing: -0.6,
        },
        pill: {
          alignItems: 'center',
          borderRadius: 999,
          flexDirection: 'row',
          flexShrink: 0,
          marginLeft: 12,
          paddingHorizontal: 10,
          paddingVertical: 5,
        },
        metaRow: {
          alignItems: 'center',
          flexDirection: 'row',
          marginTop: 4,
          width: '100%',
        },
        subtitleCol: {
          flex: 1,
          justifyContent: 'center',
          minWidth: 0,
        },
        outcomeLabelWrap: {
          flexShrink: 0,
          marginLeft: 12,
          paddingRight: 10,
        },
        dot: {
          borderRadius: 4,
          height: 7,
          marginRight: 6,
          width: 7,
        },
        pillIcon: {
          marginRight: 6,
        },
        pillLabel: {
          fontSize: 13,
          fontWeight: '600',
          letterSpacing: -0.1,
        },
        outcomeLabel: {
          color: colors.textMuted,
          fontSize: 12,
          fontWeight: '500',
          letterSpacing: -0.05,
          textAlign: 'right',
        },
        subtitle: {
          color: colors.textMuted,
          fontSize: 15,
          fontWeight: '400',
          letterSpacing: -0.15,
        },
      }),
    [colors.text, colors.textMuted],
  );

  return (
    <View>
      <View style={styles.titleRow}>
        <View style={styles.titleCol}>
          <AppText accessibilityRole="header" style={styles.date}>
            {date}
          </AppText>
        </View>
        {showStatus ? (
          <View
            accessibilityLabel={pill.label}
            accessible
            style={[styles.pill, { backgroundColor: tone.bg }]}
          >
            {pill.icon ? (
              <Ionicons
                accessibilityElementsHidden
                color={tone.text}
                importantForAccessibility="no"
                name={pill.icon}
                size={13}
                style={styles.pillIcon}
              />
            ) : (
              <View
                accessibilityElementsHidden
                importantForAccessibility="no"
                style={[styles.dot, { backgroundColor: tone.dot }]}
              />
            )}
            <AppText
              accessibilityElementsHidden
              importantForAccessibility="no"
              style={[styles.pillLabel, { color: tone.text }]}
            >
              {pill.label}
            </AppText>
          </View>
        ) : null}
      </View>
      {subtitleText || (showStatus && outcomePill) ? (
        <View style={styles.metaRow}>
          <View style={styles.subtitleCol}>
            {subtitleText ? <AppText style={styles.subtitle}>{subtitleText}</AppText> : null}
          </View>
          {showStatus && outcomePill ? (
            <View style={styles.outcomeLabelWrap}>
              <AppText accessibilityLabel={outcomePill.label} style={styles.outcomeLabel}>
                {outcomePill.label}
              </AppText>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
