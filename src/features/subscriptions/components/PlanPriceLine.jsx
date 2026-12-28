import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import {
  AppText,
  AppTextInput,
  iosKeyboardDoneAccessoryInputProps,
  normalizeCustomJobPriceInput,
} from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { formatCadenceLabel } from '../constants/planCadence';
import { partsForCadenceKey } from '../utils/planFormDraft';

function scheduleLabel(cadenceKey, t) {
  const parts = partsForCadenceKey(cadenceKey);
  if (!parts) return t('subscriptions.monthly');
  return formatCadenceLabel(cadenceKey);
}

/**
 * One schedule and its price, edited on the same row.
 *
 * @param {object} props
 * @param {string} props.cadenceKey
 * @param {string} props.priceText
 * @param {boolean} [props.scheduleLocked] A price already on the plan cannot change schedule.
 * @param {boolean} [props.embedded] Row only. The parent card draws the outline.
 * @param {() => void} props.onPressSchedule
 * @param {(priceText: string) => void} props.onChangePrice
 */
export function PlanPriceLine({
  cadenceKey,
  priceText,
  scheduleLocked = false,
  embedded = false,
  onPressSchedule,
  onChangePrice,
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const label = scheduleLabel(cadenceKey, t);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        shell: {
          alignItems: 'center',
          backgroundColor: embedded ? 'transparent' : colors.inputBg,
          borderColor: embedded ? 'transparent' : colors.inputBorder,
          borderRadius: embedded ? 0 : 14,
          borderWidth: embedded ? 0 : 1,
          flexDirection: 'row',
          gap: 8,
          minHeight: 56,
          paddingLeft: 16,
          paddingRight: 12,
          width: '100%',
        },
        scheduleHit: {
          flex: 1,
          minWidth: 0,
        },
        scheduleRow: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 6,
          minHeight: 44,
          width: '100%',
        },
        labelCol: {
          flex: 1,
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
        chevronCol: {
          alignItems: 'center',
          height: 22,
          justifyContent: 'center',
          width: 22,
        },
        priceBox: {
          alignItems: 'center',
          backgroundColor: embedded ? colors.inputBg : colors.buttonSecondaryBg,
          borderColor: colors.border,
          borderRadius: 12,
          borderWidth: StyleSheet.hairlineWidth,
          flexDirection: 'row',
          height: 40,
          paddingHorizontal: 10,
          width: 108,
        },
        prefixCol: {
          alignItems: 'center',
          justifyContent: 'center',
          width: 14,
        },
        prefix: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 16,
          fontWeight: '500',
        },
        input: {
          color: colors.inputText ?? colors.text,
          flex: 1,
          fontSize: 16,
          fontWeight: '500',
          letterSpacing: -0.2,
          padding: 0,
          ...Platform.select({
            android: { includeFontPadding: false, textAlignVertical: 'center' },
          }),
        },
      }),
    [colors, embedded],
  );

  const scheduleBody = (
    <View style={styles.scheduleRow}>
      <View style={styles.labelCol}>
        <AppText numberOfLines={1} style={styles.label}>
          {label}
        </AppText>
      </View>
      {scheduleLocked ? null : (
        <View style={styles.chevronCol}>
          <Ionicons color={colors.textMuted} name="chevron-down" size={16} />
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.shell}>
      {scheduleLocked ? (
        <View style={styles.scheduleHit}>{scheduleBody}</View>
      ) : (
        <Pressable
          accessibilityLabel={t('subscriptions.changeSchedule', {
            label,
            defaultValue: `${label}. Change schedule`,
          })}
          accessibilityRole="button"
          style={styles.scheduleHit}
          onPress={onPressSchedule}
        >
          {scheduleBody}
        </Pressable>
      )}
      <View style={styles.priceBox}>
        <View style={styles.prefixCol}>
          <AppText style={styles.prefix}>$</AppText>
        </View>
        <AppTextInput
          accessibilityLabel={t('subscriptions.priceA11y', {
            label,
            defaultValue: `${label} price`,
          })}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={colors.placeholder}
          style={styles.input}
          value={priceText}
          onChangeText={(text) => onChangePrice(normalizeCustomJobPriceInput(text))}
          {...iosKeyboardDoneAccessoryInputProps({})}
        />
      </View>
    </View>
  );
}
