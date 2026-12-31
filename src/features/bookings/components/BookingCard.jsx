import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, SurfaceCard } from '../../../components/ui';
import { appDateLocale } from '../../../i18n';
import { useTheme } from '../../../theme';
import { parseBookingStartLocalMs } from '../../home/utils/bookingStart';
import { bookingShowsDepositDue } from '../utils/bookingDepositStatus';
import { getBookingStatusVisualKind } from '../utils/bookingStatusVisual';
import { formatBookingServiceLabel } from '../utils/formatBookingServiceLabel';

/**
 * Clock on the first line, meridiem underneath. Built from local hours so Spanish
 * `a.m.` / `p.m.` still stacks the same way as English AM/PM.
 *
 * @param {Date} date
 * @param {(key: string) => string} t
 * @returns {{ time: string, meridiem: string }}
 */
function bookingCardClockParts(date, t) {
  const hours24 = date.getHours();
  const hours12 = hours24 % 12 || 12;
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return {
    time: `${hours12}:${minutes}`,
    meridiem: hours24 >= 12 ? t('common.pm') : t('common.am'),
  };
}

/**
 * Summary row for a booking (details screen later).
 *
 * @param {{
 *   booking: object;
 *   variant?: 'standalone' | 'underDateHeader';
 *   showRelativeLine?: boolean;
 *   onPress?: () => void;
 * }} props
 */
export function BookingCard({ booking, variant = 'standalone', showRelativeLine = true, onPress }) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const serviceTitle = formatBookingServiceLabel(booking);
  const customerName = booking.customer_name?.trim() || t('common.customer');
  const scheduleMs = useMemo(
    () => parseBookingStartLocalMs(booking.scheduled_date, booking.start_time),
    [booking.scheduled_date, booking.start_time],
  );
  const timeParts = useMemo(() => {
    if (!Number.isFinite(scheduleMs)) {
      return { time: '—', meridiem: '', date: '' };
    }
    const d = new Date(scheduleMs);
    const { time, meridiem } = bookingCardClockParts(d, t);
    return {
      time,
      meridiem,
      date:
        variant === 'underDateHeader'
          ? ''
          : d.toLocaleDateString(appDateLocale(i18n.language), {
              month: 'short',
              day: 'numeric',
            }),
    };
  }, [i18n.language, scheduleMs, t, variant]);
  const vehicleLine = useMemo(() => {
    const parts = [
      booking.customer_vehicle_year != null && String(booking.customer_vehicle_year).trim(),
      booking.customer_vehicle_make?.trim(),
      booking.customer_vehicle_model?.trim(),
      booking.vehicle_year,
      booking.vehicle_make?.trim(),
      booking.vehicle_model?.trim(),
      booking.vehicle_color?.trim(),
    ].filter(Boolean);
    if (parts.length > 0) {
      return parts.join(' ');
    }
    const singleFieldVehicle =
      booking.vehicle?.trim() ||
      booking.vehicle_name?.trim() ||
      booking.car?.trim() ||
      booking.car_name?.trim();
    return singleFieldVehicle || '';
  }, [
    booking.car,
    booking.car_name,
    booking.customer_vehicle_make,
    booking.customer_vehicle_model,
    booking.customer_vehicle_year,
    booking.vehicle,
    booking.vehicle_color,
    booking.vehicle_make,
    booking.vehicle_model,
    booking.vehicle_name,
    booking.vehicle_year,
  ]);
  const hasVehicleLine = vehicleLine.length > 0;
  const statusKind = getBookingStatusVisualKind(booking.status);
  const depositDue = statusKind === 'scheduled' && bookingShowsDepositDue(booking);
  const statusLabel = useMemo(() => {
    if (statusKind === 'cancelled') {
      return t('bookings.statusCanceled');
    }
    if (statusKind === 'completed') {
      return t('bookings.statusCompleted');
    }
    if (statusKind === 'requested') {
      return t('bookings.statusRequested');
    }
    if (depositDue) {
      return t('bookings.depositDue');
    }
    return t('bookings.statusConfirmed');
  }, [depositDue, statusKind, t]);
  const statusStyle = useMemo(() => {
    if (statusKind === 'cancelled') {
      return {
        bg: 'rgba(248,113,113,0.16)',
        text: '#f87171',
        icon: '#f87171',
        iconName: 'close-circle',
      };
    }
    if (statusKind === 'completed') {
      return {
        bg: 'rgba(125,211,252,0.16)',
        text: '#7dd3fc',
        icon: '#7dd3fc',
        iconName: 'checkmark-done-circle',
      };
    }
    if (statusKind === 'requested' || depositDue) {
      return {
        bg: 'rgba(245,184,61,0.16)',
        text: '#F5B83D',
        icon: '#F5B83D',
        iconName: 'time-outline',
      };
    }
    return {
      bg: 'rgba(16,185,129,0.16)',
      text: '#10b981',
      icon: '#10b981',
      iconName: 'checkmark-circle',
    };
  }, [depositDue, statusKind]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          paddingHorizontal: 12,
          paddingVertical: 12,
        },
        row: {
          alignItems: 'stretch',
          flexDirection: 'row',
        },
        timeCol: {
          alignItems: 'center',
          justifyContent: 'center',
          width: 56,
        },
        timeText: {
          color: colors.text,
          fontSize: 15,
          fontWeight: '600',
          letterSpacing: -0.1,
          lineHeight: 19,
          textAlign: 'center',
        },
        meridiem: {
          color: colors.textSecondary,
          fontSize: 11,
          fontWeight: '500',
          lineHeight: 14,
          marginTop: 1,
          textAlign: 'center',
        },
        date: {
          color: colors.textSecondary,
          fontSize: 12,
          fontWeight: '500',
          marginTop: 5,
          textAlign: 'center',
        },
        divider: {
          backgroundColor: colors.borderStrong,
          borderRadius: 999,
          marginLeft: 2,
          marginRight: 10,
          width: 1,
        },
        mainCol: {
          flex: 1,
          minWidth: 0,
        },
        topRow: {
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'space-between',
          minHeight: 26,
        },
        customerName: {
          color: colors.text,
          flex: 1,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
          marginRight: 10,
          minWidth: 0,
        },
        statusPill: {
          alignItems: 'center',
          borderRadius: 999,
          flexDirection: 'row',
          gap: 6,
          paddingHorizontal: 10,
          paddingVertical: 6,
        },
        statusText: {
          fontSize: 10,
          fontWeight: '600',
          letterSpacing: 0.15,
        },
        metaRow: {
          alignItems: 'stretch',
          flexDirection: 'row',
          marginTop: 10,
          minWidth: 0,
        },
        metaStack: {
          flex: 1,
          minWidth: 0,
        },
        serviceMetaText: {
          color: colors.text,
          fontSize: 12,
          fontWeight: '500',
          letterSpacing: -0.08,
          lineHeight: 16,
          minWidth: 0,
        },
        vehicleMetaText: {
          color: colors.textMuted,
          fontSize: 12,
          fontWeight: '400',
          letterSpacing: -0.05,
          lineHeight: 16,
          marginTop: 3,
          minWidth: 0,
          opacity: 0.92,
        },
        chevron: {
          alignItems: 'center',
          alignSelf: 'stretch',
          justifyContent: 'flex-end',
          marginLeft: 8,
          paddingBottom: 1,
          paddingHorizontal: 2,
        },
        hiddenMeridiemSpacer: {
          height: 14,
        },
        unknownSchedule: {
          color: colors.textMuted,
          fontSize: 15,
          fontWeight: '600',
          lineHeight: 19,
        },
      }),
    [colors],
  );

  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      <SurfaceCard style={styles.card}>
        <View style={styles.row}>
          <View style={styles.timeCol}>
            {timeParts.time === '—' ? (
              <AppText style={styles.unknownSchedule}>—</AppText>
            ) : (
              <>
                <AppText style={styles.timeText}>{timeParts.time}</AppText>
                {timeParts.meridiem ? (
                  <AppText style={styles.meridiem}>{timeParts.meridiem}</AppText>
                ) : (
                  <View style={styles.hiddenMeridiemSpacer} />
                )}
                {timeParts.date ? <AppText style={styles.date}>{timeParts.date}</AppText> : null}
              </>
            )}
          </View>
          <View style={styles.divider} />
          <View style={styles.mainCol}>
            <View style={styles.topRow}>
              <AppText numberOfLines={1} style={styles.customerName}>
                {customerName}
              </AppText>
              <View style={[styles.statusPill, { backgroundColor: statusStyle.bg }]}>
                <Ionicons color={statusStyle.icon} name={statusStyle.iconName} size={12} />
                <AppText style={[styles.statusText, { color: statusStyle.text }]}>
                  {statusLabel}
                </AppText>
              </View>
            </View>
            <View style={styles.metaRow}>
              <View style={styles.metaStack}>
                <AppText ellipsizeMode="tail" numberOfLines={2} style={styles.serviceMetaText}>
                  {serviceTitle}
                </AppText>
                {hasVehicleLine ? (
                  <AppText ellipsizeMode="tail" numberOfLines={2} style={styles.vehicleMetaText}>
                    {vehicleLine}
                  </AppText>
                ) : null}
              </View>
              <View style={styles.chevron}>
                <Ionicons color={colors.textMuted} name="chevron-forward" size={19} />
              </View>
            </View>
          </View>
        </View>
      </SurfaceCard>
    </Pressable>
  );
}
