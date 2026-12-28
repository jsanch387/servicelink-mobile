import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { PLAN_CADENCE_PRESETS, formatCadenceLabel } from '../constants/planCadence';
import { partsForCadenceKey } from '../utils/planFormDraft';

/**
 * The five schedules a plan can offer. Taken ones stay visible and cannot be picked.
 *
 * @param {object} props
 * @param {string} props.selectedKey
 * @param {string[]} props.takenKeys Schedules already used by other rows.
 * @param {boolean} props.canRemove
 * @param {(cadenceKey: string) => void} props.onSelect
 * @param {() => void} props.onRemove
 */
export function PlanSchedulePicker({ selectedKey, takenKeys, canRemove, onSelect, onRemove }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const taken = new Set(takenKeys);

  const presets = PLAN_CADENCE_PRESETS.map((preset) => ({
    key: preset.key,
    label: formatCadenceLabel(preset.key),
  }));
  let choices = presets;
  if (!presets.some((choice) => choice.key === selectedKey)) {
    const parts = partsForCadenceKey(selectedKey);
    if (parts) {
      choices = [{ key: selectedKey, label: formatCadenceLabel(selectedKey) }, ...presets];
    }
  }

  const styles = useMemo(
    () =>
      StyleSheet.create({
        list: {
          gap: 8,
          paddingBottom: 8,
        },
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 12,
          minHeight: 52,
          paddingHorizontal: 4,
          width: '100%',
        },
        rowTaken: {
          opacity: 0.45,
        },
        copy: {
          flex: 1,
          gap: 2,
          justifyContent: 'center',
          minWidth: 0,
        },
        label: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 16,
          fontWeight: '500',
          letterSpacing: -0.2,
        },
        taken: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 13,
          fontWeight: '500',
        },
        markCol: {
          alignItems: 'center',
          height: 24,
          justifyContent: 'center',
          width: 24,
        },
        removeHit: {
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 44,
          marginTop: 8,
        },
        remove: {
          color: colors.danger,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 16,
          fontWeight: '600',
        },
      }),
    [colors],
  );

  return (
    <View style={styles.list}>
      {choices.map((choice) => {
        const selected = choice.key === selectedKey;
        const unavailable = taken.has(choice.key);
        return (
          <Pressable
            key={choice.key}
            accessibilityRole="button"
            accessibilityState={{ disabled: unavailable, selected }}
            disabled={unavailable}
            onPress={() => onSelect(choice.key)}
          >
            {({ pressed }) => (
              <View
                style={[
                  styles.row,
                  unavailable && styles.rowTaken,
                  pressed && !unavailable && { opacity: 0.72 },
                ]}
              >
                <View style={styles.copy}>
                  <AppText numberOfLines={1} style={styles.label}>
                    {choice.label}
                  </AppText>
                  {unavailable ? (
                    <AppText style={styles.taken}>
                      {t('subscriptions.alreadyAdded', { defaultValue: 'Already added' })}
                    </AppText>
                  ) : null}
                </View>
                <View style={styles.markCol}>
                  {unavailable ? null : (
                    <Ionicons
                      color={selected ? colors.text : colors.textMuted}
                      name={selected ? 'radio-button-on' : 'radio-button-off'}
                      size={22}
                    />
                  )}
                </View>
              </View>
            )}
          </Pressable>
        );
      })}
      {canRemove ? (
        <Pressable
          accessibilityLabel={t('subscriptions.removeThisSchedule', {
            defaultValue: 'Remove this schedule',
          })}
          accessibilityRole="button"
          onPress={onRemove}
        >
          <View style={styles.removeHit}>
            <AppText style={styles.remove}>
              {t('subscriptions.removeThisSchedule', { defaultValue: 'Remove this schedule' })}
            </AppText>
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}
