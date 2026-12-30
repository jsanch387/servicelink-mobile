import { Ionicons } from '@expo/vector-icons';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Keyboard, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { BottomSheetModal } from './BottomSheetModal';
import { Button } from './Button';
import {
  formatAddonDurationFromHHmm,
  formatServiceDurationSelectLabel,
  normalizeAddonDurationHHmmForPicker,
  normalizeServiceDurationHHmm,
  serviceDurationHHmmToMinutes,
  SERVICE_DURATION_MAX_MINUTES,
  SERVICE_DURATION_MIN_MINUTES,
} from './durationTime';
import { WheelColumn } from './wheelPicker';

const HOURS = Array.from({ length: 11 }, (_, i) => String(i));
const MINUTES = ['00', '30'];

function resolveDraftFromValue(value, mode) {
  if (mode === 'addon') {
    const trimmed = String(value ?? '').trim();
    const base = trimmed ? normalizeAddonDurationHHmmForPicker(trimmed) || '00:30' : '00:00';
    const [h = '00', m = '00'] = base.split(':');
    return {
      hour: String(Math.min(10, Math.max(0, parseInt(h, 10) || 0))),
      minute: m === '30' ? '30' : '00',
    };
  }
  const base = String(value ?? '').trim()
    ? normalizeServiceDurationHHmm(value) || '01:00'
    : '01:00';
  const [h = '01', m = '00'] = base.split(':');
  return {
    hour: String(Math.min(10, Math.max(0, parseInt(h, 10) || 1))),
    minute: m === '30' ? '30' : '00',
  };
}

export function DurationSelectField({
  value,
  onValueChange,
  placeholder,
  label,
  triggerStyle,
  containerStyle,
  /** Tighter rhythm for side-by-side fields (e.g. price + duration row). */
  compact = false,
  /** `'addon'`: optional extra time (0 = none); `'service'`: core duration (30+ min). */
  mode = 'service',
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const resolvedPlaceholder = placeholder ?? t('common.selectDuration');
  const resolvedLabel = label === undefined ? t('common.duration') : label;
  const [open, setOpen] = useState(false);
  const [draftHour, setDraftHour] = useState('1');
  const [draftMinute, setDraftMinute] = useState('00');
  const hoursRef = useRef(null);
  const minutesRef = useRef(null);

  function openSheet() {
    Keyboard.dismiss();
    const next = resolveDraftFromValue(value, mode);
    setDraftHour(next.hour);
    setDraftMinute(next.minute);
    setOpen(true);
  }

  function closeSheet() {
    setOpen(false);
  }

  function applySelection() {
    let total = (parseInt(draftHour, 10) || 0) * 60 + (draftMinute === '30' ? 30 : 0);
    if (mode === 'addon' && total <= 0) {
      onValueChange('');
      closeSheet();
      return;
    }
    total = Math.max(SERVICE_DURATION_MIN_MINUTES, Math.min(SERVICE_DURATION_MAX_MINUTES, total));
    const h = Math.floor(total / 60);
    const m = total % 60;
    onValueChange(`${String(h).padStart(2, '0')}:${m === 30 ? '30' : '00'}`);
    closeSheet();
  }

  const display = useMemo(() => {
    const trimmed = String(value ?? '').trim();
    if (!trimmed) return resolvedPlaceholder;
    if (mode === 'addon') {
      const mins = serviceDurationHHmmToMinutes(trimmed);
      if (mins <= 0) return resolvedPlaceholder;
      return formatAddonDurationFromHHmm(trimmed);
    }
    return formatServiceDurationSelectLabel(normalizeServiceDurationHHmm(value) || value);
  }, [value, mode, resolvedPlaceholder]);

  return (
    <View style={[styles.field, compact && styles.fieldCompact, containerStyle]}>
      {resolvedLabel ? (
        typeof resolvedLabel === 'string' ? (
          <AppText
            style={[
              styles.fieldLabel,
              compact && styles.fieldLabelCompact,
              { color: colors.textMuted },
            ]}
          >
            {resolvedLabel}
          </AppText>
        ) : (
          <View style={[styles.fieldLabelNodeWrap, compact && styles.fieldLabelCompact]}>
            {resolvedLabel}
          </View>
        )
      ) : null}

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={openSheet}
        style={[
          styles.trigger,
          {
            backgroundColor: colors.cardSurface,
            borderColor: colors.inputBorder,
          },
          triggerStyle,
        ]}
      >
        <View style={styles.triggerLabelCol}>
          <AppText
            numberOfLines={1}
            style={[
              styles.triggerText,
              { color: String(value ?? '').trim() ? colors.text : colors.placeholder },
            ]}
          >
            {display}
          </AppText>
        </View>
        <View style={styles.chevronCol}>
          <Ionicons color={colors.textMuted} name="chevron-down" size={22} />
        </View>
      </TouchableOpacity>

      <BottomSheetModal
        allowBackdropClose
        fitContent
        footer={
          <View style={styles.footer}>
            <Button
              fullWidth
              title={t('common.setDuration')}
              variant="primary"
              onPress={applySelection}
            />
          </View>
        }
        showCloseButton
        title={t('common.selectDuration')}
        visible={open}
        onRequestClose={closeSheet}
      >
        {open ? (
          <View style={styles.dialsRow}>
            <WheelColumn
              listRef={hoursRef}
              selected={draftHour}
              values={HOURS}
              onSelectedChange={setDraftHour}
            />
            <AppText style={[styles.colon, { color: colors.textMuted }]}>:</AppText>
            <WheelColumn
              listRef={minutesRef}
              selected={draftMinute}
              values={MINUTES}
              wheelStyle={styles.minuteWheel}
              onSelectedChange={setDraftMinute}
            />
          </View>
        ) : null}
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    marginTop: 14,
  },
  fieldCompact: {
    marginTop: 0,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  fieldLabelCompact: {
    marginBottom: 6,
  },
  fieldLabelNodeWrap: {
    marginBottom: 8,
  },
  trigger: {
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 52,
    paddingHorizontal: 12,
    width: '100%',
  },
  triggerLabelCol: {
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
    paddingLeft: 6,
  },
  triggerText: {
    fontSize: 16,
    fontWeight: '500',
  },
  chevronCol: {
    alignItems: 'center',
    height: 24,
    justifyContent: 'center',
    marginLeft: 8,
    width: 24,
  },
  footer: {
    marginTop: 4,
  },
  dialsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  minuteWheel: {
    width: 76,
  },
  colon: { fontSize: 20, fontWeight: '500', textAlign: 'center', width: 16 },
});
