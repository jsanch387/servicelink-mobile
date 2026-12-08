import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  AppText,
  SelectField,
  SurfaceTextField,
  normalizeCustomJobPriceInput,
} from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { PLAN_CADENCE_PRESETS } from '../constants/planCadence';
import { formatPlanScheduleLabel } from '../utils/planPriceDisplay';
import { emptyPriceRow, partsForCadenceKey } from '../utils/planFormDraft';

function labelForKey(cadenceKey) {
  const parts = partsForCadenceKey(cadenceKey);
  if (!parts) return 'Monthly';
  return formatPlanScheduleLabel(parts.count, parts.interval);
}

function choicesForRow(rows, row) {
  const used = new Set(rows.filter((item) => item.key !== row.key).map((item) => item.cadenceKey));
  const choices = PLAN_CADENCE_PRESETS.filter(
    (preset) => preset.key === row.cadenceKey || !used.has(preset.key),
  ).map((preset) => ({
    value: preset.key,
    label: formatPlanScheduleLabel(preset.count, preset.interval),
  }));
  if (!choices.some((choice) => choice.value === row.cadenceKey)) {
    choices.unshift({ value: row.cadenceKey, label: labelForKey(row.cadenceKey) });
  }
  return choices;
}

/**
 * Prices you edit in place. A blank amount is not saved.
 *
 * @param {object} props
 * @param {Array<{ key: string, cadenceKey: string, priceText: string }>} props.rows
 * @param {(next: Array<{ key: string, cadenceKey: string, priceText: string }>) => void} props.onChange
 */
export function PlanPriceRows({ rows, onChange }) {
  const { colors } = useTheme();
  const list = Array.isArray(rows) && rows.length > 0 ? rows : [emptyPriceRow()];
  const usedKeys = list.map((row) => row.cadenceKey);
  const canAdd = PLAN_CADENCE_PRESETS.some((preset) => !usedKeys.includes(preset.key));

  const styles = useMemo(
    () =>
      StyleSheet.create({
        stack: {
          gap: 10,
        },
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 8,
          width: '100%',
        },
        scheduleCol: {
          flex: 1.15,
          minWidth: 0,
        },
        priceCol: {
          flex: 0.85,
          minWidth: 0,
        },
        removeCol: {
          alignItems: 'center',
          justifyContent: 'center',
          width: 36,
        },
        removeHit: {
          alignItems: 'center',
          height: 36,
          justifyContent: 'center',
          width: 36,
        },
        addHit: {
          alignSelf: 'flex-start',
          minHeight: 44,
          justifyContent: 'center',
        },
        addFace: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 6,
        },
        addLabel: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 15,
          fontWeight: '600',
          letterSpacing: -0.1,
        },
      }),
    [colors],
  );

  const updateRow = (key, patch) => {
    onChange(list.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  };

  return (
    <View style={styles.stack}>
      {list.map((row) => (
        <View key={row.key} style={styles.row}>
          <View style={styles.scheduleCol}>
            <SelectField
              fieldStyle={{ marginTop: 0 }}
              options={choicesForRow(list, row)}
              title="How often"
              value={row.cadenceKey}
              onValueChange={(cadenceKey) => updateRow(row.key, { cadenceKey })}
            />
          </View>
          <View style={styles.priceCol}>
            <SurfaceTextField
              accessibilityLabel="Price"
              compact
              containerStyle={{ marginBottom: 0 }}
              keyboardType="decimal-pad"
              placeholder="0"
              prefixText="$"
              value={row.priceText}
              onChangeText={(text) =>
                updateRow(row.key, { priceText: normalizeCustomJobPriceInput(text) })
              }
            />
          </View>
          <View style={styles.removeCol}>
            {list.length > 1 ? (
              <Pressable
                accessibilityLabel={`Remove ${labelForKey(row.cadenceKey)} price`}
                accessibilityRole="button"
                hitSlop={8}
                style={styles.removeHit}
                onPress={() => {
                  void Haptics.selectionAsync().catch(() => {});
                  onChange(list.filter((item) => item.key !== row.key));
                }}
              >
                <Ionicons color={colors.danger} name="trash-outline" size={18} />
              </Pressable>
            ) : null}
          </View>
        </View>
      ))}

      {canAdd ? (
        <Pressable
          accessibilityLabel="Add price"
          accessibilityRole="button"
          style={styles.addHit}
          onPress={() => {
            void Haptics.selectionAsync().catch(() => {});
            onChange([...list, emptyPriceRow(usedKeys)]);
          }}
        >
          {({ pressed }) => (
            <View style={[styles.addFace, pressed && { opacity: 0.6 }]}>
              <Ionicons color={colors.text} name="add" size={18} />
              <AppText style={styles.addLabel}>Add price</AppText>
            </View>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}
