import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, WheelColumn } from '../../../components/ui';
import { useTheme } from '../../../theme';

const HOURS = Array.from({ length: 11 }, (_, index) => String(index));
const MINUTES = ['00', '30'];

function partsFromValue(value) {
  const [hours = '01', minutes = '00'] = String(value ?? '01:00').split(':');
  const hour = String(Math.min(10, Math.max(0, parseInt(hours, 10) || 0)));
  return { hour, minute: minutes === '30' ? '30' : '00' };
}

function toHhmm(hour, minute) {
  let total = (parseInt(hour, 10) || 0) * 60 + (minute === '30' ? 30 : 0);
  if (total < 30) total = 30;
  if (total > 630) total = 630;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return `${String(hours).padStart(2, '0')}:${minutes === 30 ? '30' : '00'}`;
}

/**
 * Half-hour visit length wheels. Reports the current length as it changes.
 *
 * @param {object} props
 * @param {string} props.value
 * @param {(hhmm: string) => void} props.onChange
 */
export function PlanDurationPicker({ value, onChange }) {
  const { colors } = useTheme();
  const initial = partsFromValue(value);
  const [hour, setHour] = useState(initial.hour);
  const [minute, setMinute] = useState(initial.minute);
  const hourRef = useRef(initial.hour);
  const minuteRef = useRef(initial.minute);
  const hoursListRef = useRef(null);
  const minutesListRef = useRef(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    onChangeRef.current(toHhmm(hourRef.current, minuteRef.current));
  }, []);

  return (
    <View style={styles.row}>
      <WheelColumn
        listRef={hoursListRef}
        selected={hour}
        values={HOURS}
        onSelectedChange={(next) => {
          hourRef.current = next;
          setHour(next);
          onChangeRef.current(toHhmm(next, minuteRef.current));
        }}
      />
      <AppText style={[styles.colon, { color: colors.textMuted }]}>:</AppText>
      <WheelColumn
        listRef={minutesListRef}
        selected={minute}
        values={MINUTES}
        wheelStyle={styles.minutes}
        onSelectedChange={(next) => {
          minuteRef.current = next;
          setMinute(next);
          onChangeRef.current(toHhmm(hourRef.current, next));
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  minutes: {
    width: 76,
  },
  colon: {
    fontSize: 20,
    fontWeight: '500',
    textAlign: 'center',
    width: 16,
  },
});
