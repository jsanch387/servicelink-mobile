import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, SurfaceCard, SurfaceTextField } from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { PLAN_CADENCE_PRESETS } from '../constants/planCadence';
import { emptyPriceRow } from '../utils/planFormDraft';
import { PlanPriceLine } from './PlanPriceLine';
import { PlanVisitLengthRow } from './PlanVisitLengthRow';

/**
 * Name, visit length, and prices for one option. Schedules open in the parent sheet.
 *
 * @param {object} props
 * @param {{ name: string, durationHHmm: string, prices: Array<{ key: string, cadenceKey: string, priceText: string, existing?: boolean }> }} props.draft
 * @param {string} props.namePlaceholder
 * @param {(next: props['draft']) => void} props.onChange
 * @param {() => void} props.onPressDuration
 * @param {(rowKey: string) => void} props.onPressSchedule
 */
export function PlanOptionEditor({
  draft,
  namePlaceholder,
  onChange,
  onPressDuration,
  onPressSchedule,
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const prices = Array.isArray(draft?.prices) ? draft.prices : [];
  const usedKeys = prices.map((row) => row.cadenceKey);
  const canAdd = PLAN_CADENCE_PRESETS.some((preset) => !usedKeys.includes(preset.key));

  const styles = useMemo(
    () =>
      StyleSheet.create({
        stack: {
          gap: 14,
          paddingBottom: 8,
        },
        fieldReset: {
          marginBottom: 0,
        },
        priceCard: {
          overflow: 'hidden',
        },
        rowHairline: {
          backgroundColor: colors.border,
          height: StyleSheet.hairlineWidth,
          marginLeft: 16,
        },
        addHit: {
          alignSelf: 'flex-start',
          justifyContent: 'center',
          minHeight: 44,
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

  const updatePrice = (key, priceText) => {
    onChange({
      ...draft,
      prices: prices.map((row) => (row.key === key ? { ...row, priceText } : row)),
    });
  };

  return (
    <View style={styles.stack}>
      <SurfaceTextField
        autoCapitalize="words"
        compact
        containerStyle={styles.fieldReset}
        label={t('subscriptions.name', { defaultValue: 'Name' })}
        placeholder={namePlaceholder}
        value={draft?.name ?? ''}
        onChangeText={(name) => onChange({ ...draft, name })}
      />
      <SurfaceCard outlined padding="none" style={styles.priceCard}>
        <PlanVisitLengthRow embedded value={draft?.durationHHmm} onPress={onPressDuration} />
        {prices.map((row) => (
          <View key={row.key}>
            <View style={styles.rowHairline} />
            <PlanPriceLine
              embedded
              cadenceKey={row.cadenceKey}
              priceText={row.priceText}
              scheduleLocked={Boolean(row.existing)}
              onChangePrice={(priceText) => updatePrice(row.key, priceText)}
              onPressSchedule={() => onPressSchedule(row.key)}
            />
          </View>
        ))}
      </SurfaceCard>
      {canAdd ? (
        <Pressable
          accessibilityLabel={t('subscriptions.addSchedule', { defaultValue: 'Add schedule' })}
          accessibilityRole="button"
          style={styles.addHit}
          onPress={() => {
            void Haptics.selectionAsync().catch(() => {});
            onChange({
              ...draft,
              prices: [...prices, { ...emptyPriceRow(usedKeys), priceText: '', existing: false }],
            });
          }}
        >
          {({ pressed }) => (
            <View style={[styles.addFace, pressed && { opacity: 0.6 }]}>
              <Ionicons color={colors.text} name="add" size={18} />
              <AppText style={styles.addLabel}>
                {t('subscriptions.addSchedule', { defaultValue: 'Add schedule' })}
              </AppText>
            </View>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}
