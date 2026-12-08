import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  AppText,
  DurationSelectField,
  SurfaceCard,
  SurfaceTextField,
} from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { emptyOptionDraft } from '../utils/planFormDraft';
import { PlanPriceRows } from './PlanPriceRows';

const MODES = [
  {
    id: 'single',
    title: 'One price',
    detail: 'Everyone pays the same.',
  },
  {
    id: 'options',
    title: 'Different prices',
    detail: 'Charge by size, like a car or a truck.',
  },
];

/**
 * How the plan is priced. Prices are edited in place.
 *
 * @param {object} props
 * @param {'single' | 'options'} props.mode
 * @param {(mode: 'single' | 'options') => void} props.onModeChange
 * @param {string} props.durationHHmm
 * @param {(value: string) => void} props.onDurationChange
 * @param {Array<{ key: string, cadenceKey: string, priceText: string }>} props.priceRows
 * @param {(rows: Array<{ key: string, cadenceKey: string, priceText: string }>) => void} props.onPriceRowsChange
 * @param {Array<{ key: string, id: string | null, name: string, durationHHmm: string, prices: Array<{ key: string, cadenceKey: string, priceText: string }> }>} props.options
 * @param {(options: typeof props.options) => void} props.onOptionsChange
 */
export function PlanPricingEditor({
  mode,
  onModeChange,
  durationHHmm,
  onDurationChange,
  priceRows,
  onPriceRowsChange,
  options,
  onOptionsChange,
}) {
  const { colors } = useTheme();
  const optionList = Array.isArray(options) ? options : [];

  const styles = useMemo(
    () =>
      StyleSheet.create({
        section: {
          gap: 14,
        },
        label: {
          color: colors.textSecondary,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 15,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        modeCard: {
          overflow: 'hidden',
        },
        modeRow: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 12,
          minHeight: 64,
          paddingHorizontal: 16,
          paddingVertical: 12,
          width: '100%',
        },
        modeCopy: {
          flex: 1,
          gap: 2,
          minWidth: 0,
        },
        modeTitle: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        modeDetail: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 13,
          fontWeight: '500',
          lineHeight: 18,
        },
        markCol: {
          alignItems: 'center',
          justifyContent: 'center',
          width: 28,
        },
        hairline: {
          backgroundColor: colors.border,
          height: StyleSheet.hairlineWidth,
          marginLeft: 16,
        },
        fieldReset: {
          marginBottom: 0,
        },
        optionCard: {
          gap: 14,
          paddingHorizontal: 14,
          paddingVertical: 14,
        },
        removeHit: {
          alignSelf: 'flex-start',
          justifyContent: 'center',
          minHeight: 44,
        },
        removeLabel: {
          color: colors.danger,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 15,
          fontWeight: '600',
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

  const updateOption = (key, patch) => {
    onOptionsChange(
      optionList.map((option) => (option.key === key ? { ...option, ...patch } : option)),
    );
  };

  return (
    <View style={styles.section}>
      <AppText style={styles.label}>Pricing</AppText>
      <SurfaceCard outlined padding="none" style={styles.modeCard}>
        {MODES.map((item, index) => {
          const selected = mode === item.id;
          return (
            <View key={item.id}>
              {index > 0 ? <View style={styles.hairline} /> : null}
              <Pressable
                accessibilityLabel={`${item.title}. ${item.detail}`}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => {
                  if (selected) return;
                  void Haptics.selectionAsync().catch(() => {});
                  onModeChange(item.id);
                }}
              >
                {({ pressed }) => (
                  <View style={[styles.modeRow, pressed && { opacity: 0.72 }]}>
                    <View style={styles.modeCopy}>
                      <AppText style={styles.modeTitle}>{item.title}</AppText>
                      <AppText style={styles.modeDetail}>{item.detail}</AppText>
                    </View>
                    <View style={styles.markCol}>
                      <Ionicons
                        color={selected ? colors.text : colors.textMuted}
                        name={selected ? 'checkmark-circle' : 'ellipse-outline'}
                        size={22}
                      />
                    </View>
                  </View>
                )}
              </Pressable>
            </View>
          );
        })}
      </SurfaceCard>

      {mode === 'single' ? (
        <>
          <DurationSelectField
            compact
            containerStyle={styles.fieldReset}
            label="Visit length"
            value={durationHHmm}
            onValueChange={onDurationChange}
          />
          <PlanPriceRows rows={priceRows} onChange={onPriceRowsChange} />
        </>
      ) : (
        <>
          {optionList.map((option, index) => (
            <SurfaceCard key={option.key} outlined padding="none" style={styles.optionCard}>
              <SurfaceTextField
                autoCapitalize="words"
                compact
                containerStyle={styles.fieldReset}
                label="Name"
                placeholder={index === 0 ? 'Small car' : 'Truck'}
                value={option.name}
                onChangeText={(name) => updateOption(option.key, { name })}
              />
              <DurationSelectField
                compact
                containerStyle={styles.fieldReset}
                label="Visit length"
                value={option.durationHHmm}
                onValueChange={(durationHHmmNext) =>
                  updateOption(option.key, { durationHHmm: durationHHmmNext })
                }
              />
              <PlanPriceRows
                rows={option.prices}
                onChange={(prices) => updateOption(option.key, { prices })}
              />
              {optionList.length > 1 ? (
                <Pressable
                  accessibilityLabel={`Remove ${option.name || 'option'}`}
                  accessibilityRole="button"
                  style={styles.removeHit}
                  onPress={() => {
                    void Haptics.selectionAsync().catch(() => {});
                    onOptionsChange(optionList.filter((item) => item.key !== option.key));
                  }}
                >
                  <AppText style={styles.removeLabel}>Remove</AppText>
                </Pressable>
              ) : null}
            </SurfaceCard>
          ))}
          <Pressable
            accessibilityLabel="Add option"
            accessibilityRole="button"
            style={styles.addHit}
            onPress={() => {
              void Haptics.selectionAsync().catch(() => {});
              onOptionsChange([...optionList, emptyOptionDraft()]);
            }}
          >
            {({ pressed }) => (
              <View style={[styles.addFace, pressed && { opacity: 0.6 }]}>
                <Ionicons color={colors.text} name="add" size={18} />
                <AppText style={styles.addLabel}>Add option</AppText>
              </View>
            )}
          </Pressable>
        </>
      )}
    </View>
  );
}
