import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppText,
  BottomSheetModal,
  Button,
  InlineCardError,
  SurfaceCard,
  SurfaceTextField,
  WhiteSegmentedTabs,
} from '../../../components/ui';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { ROUTES } from '../../../routes/routes';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { PlanDurationPicker } from '../components/PlanDurationPicker';
import { PlanOptionSummaryRow } from '../components/PlanOptionSummaryRow';
import { PlanPriceLine } from '../components/PlanPriceLine';
import { PlanSchedulePicker } from '../components/PlanSchedulePicker';
import { PlanVisitLengthRow } from '../components/PlanVisitLengthRow';
import { SubscriptionPlanDetailSkeleton } from '../components/SubscriptionPlanDetailSkeleton';
import { SubscriptionsCreatePlanOutcome } from '../components/SubscriptionsCreatePlanOutcome';
import { PLAN_CADENCE_PRESETS } from '../constants/planCadence';
import { useMembershipPlan } from '../hooks/useMembershipCatalog';
import { useSubscriptionsAccess } from '../hooks/useSubscriptionsAccess';
import { planSchedulesToEditorValue } from '../utils/planScheduleDraft';
import { durationHHmmFromMinutes, priceOptionDraftsFromPlan } from '../utils/planPriceOptionsDraft';
import {
  emptyOptionDraft,
  emptyPriceRow,
  optionDraftsToForm,
  priceRowsFromSchedules,
  subscriptionFormBlockReason,
} from '../utils/planFormDraft';

const PRICING_MODES = [
  { id: 'single', label: 'One price' },
  { id: 'options', label: 'Multiple prices' },
];

function createPriceRow(takenKeys = [], cadenceKey) {
  const row = emptyPriceRow(takenKeys);
  return {
    ...row,
    cadenceKey: cadenceKey || row.cadenceKey,
    priceText: '',
    existing: false,
  };
}

function blankOption() {
  const option = emptyOptionDraft();
  return {
    ...option,
    existing: false,
    prices: [createPriceRow([], 'every_1_week')],
  };
}

/**
 * Full-screen create or edit for a membership plan.
 * Route params: `{ mode?: 'create' | 'edit', planId?: string }`.
 * This pass is local only. Create shows the success screen and does not save.
 */
export function SubscriptionPlanFormScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { featureEnabled } = useSubscriptionsAccess();
  const isEdit = route.params?.mode === 'edit';
  const planId = String(route.params?.planId ?? '').trim();
  const { plan, isPending, errorMessage } = useMembershipPlan(planId);

  const [phase, setPhase] = useState(/** @type {'form' | 'success'} */ ('form'));
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [durationHHmm, setDurationHHmm] = useState('01:00');
  const [pricingMode, setPricingMode] = useState(/** @type {'single' | 'options'} */ ('single'));
  const [priceRows, setPriceRows] = useState(() => [createPriceRow([], 'every_1_week')]);
  const [options, setOptions] = useState(/** @type {Array<object>} */ ([]));
  const [durationSelection, setDurationSelection] = useState('01:00');
  const [sheet, setSheet] = useState(
    /** @type {null | 'duration' | { kind: 'schedule', rowKey: string }} */ (null),
  );
  const seededFor = useRef('');
  const seenOptionResult = useRef('');

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          backgroundColor: colors.shell,
          flex: 1,
        },
        scroll: {
          flex: 1,
        },
        content: {
          flexGrow: 1,
          gap: 18,
          paddingBottom: 24,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 12,
        },
        outcome: {
          flex: 1,
          justifyContent: 'center',
          paddingBottom: 24,
          paddingHorizontal: SCREEN_GUTTER,
        },
        fieldReset: {
          marginBottom: 0,
        },
        pricing: {
          gap: 12,
        },
        sectionLabel: {
          color: colors.textSecondary,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 15,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        modeHelp: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 14,
          fontWeight: '500',
          letterSpacing: -0.1,
          marginTop: -4,
        },
        stack: {
          gap: 10,
        },
        priceCard: {
          overflow: 'hidden',
        },
        rowHairline: {
          backgroundColor: colors.border,
          height: StyleSheet.hairlineWidth,
          marginLeft: 16,
        },
        footer: {
          gap: 8,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 8,
        },
        missing: {
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 20,
        },
      }),
    [colors],
  );

  useEffect(() => {
    if (!isEdit || !plan?.id || seededFor.current === plan.id) return;
    seededFor.current = plan.id;
    const named = priceOptionDraftsFromPlan(plan);
    const source = planSchedulesToEditorValue(plan.offeredSchedules);
    setName(String(plan.name ?? ''));
    setDescription(String(plan.description ?? ''));
    setDurationHHmm(durationHHmmFromMinutes(plan.visitDurationMinutes));
    if (named.length > 0) {
      setPricingMode('options');
      setOptions(
        optionDraftsToForm(named).map((option) => ({
          ...option,
          existing: true,
          prices: option.prices.map((row) => ({ ...row, existing: true })),
        })),
      );
      setPriceRows([createPriceRow([], 'every_1_week')]);
    } else {
      setPricingMode('single');
      setPriceRows(
        priceRowsFromSchedules(source).map((row) => ({
          ...row,
          existing: source.length > 0,
        })),
      );
      setOptions([]);
    }
  }, [isEdit, plan]);

  useEffect(() => {
    const result = route.params?.optionResult;
    if (!result?.token || seenOptionResult.current === result.token) return;
    seenOptionResult.current = result.token;
    if (result.type === 'delete' && result.key) {
      setOptions((list) => list.filter((option) => option.key !== result.key));
    } else if (result.type === 'save' && result.option?.key) {
      setOptions((list) => {
        const exists = list.some((option) => option.key === result.option.key);
        return exists
          ? list.map((option) => (option.key === result.option.key ? result.option : option))
          : [...list, result.option];
      });
    }
    navigation.setParams({ optionResult: undefined });
  }, [navigation, route.params?.optionResult]);

  const selectMode = (next) => {
    const modeNext = next === 'options' ? 'options' : 'single';
    if (modeNext === pricingMode) return;
    void Haptics.selectionAsync().catch(() => {});
    setPricingMode(modeNext);
  };

  const blockReason = subscriptionFormBlockReason({
    name,
    description,
    pricingMode,
    priceRows,
    options,
  });
  const isDuration = sheet === 'duration';
  const isSchedule = Boolean(sheet && typeof sheet === 'object');
  const scheduleRow = isSchedule
    ? (priceRows.find((row) => row.key === sheet.rowKey) ?? null)
    : null;
  const canRemoveSchedule = Boolean(scheduleRow) && !scheduleRow.existing && priceRows.length > 1;
  const singleCanAdd = PLAN_CADENCE_PRESETS.some(
    (preset) => !priceRows.some((row) => row.cadenceKey === preset.key),
  );

  const openOption = (option, isNew) => {
    navigation.navigate(ROUTES.SUBSCRIPTION_PLAN_OPTION, {
      option,
      isNew,
      namePlaceholder: isNew && options.length > 0 ? 'SUV' : 'Sedan',
      others: options
        .filter((item) => item.key !== option.key)
        .map((item) => ({ key: item.key, name: item.name })),
    });
  };

  const openDuration = () => {
    setDurationSelection(durationHHmm || '01:00');
    setSheet('duration');
  };

  const commitDuration = () => {
    setDurationHHmm(durationSelection || '01:00');
    setSheet(null);
  };

  const selectSchedule = (cadenceKey) => {
    if (!sheet || typeof sheet !== 'object') return;
    setPriceRows((rows) =>
      rows.map((row) => (row.key === sheet.rowKey ? { ...row, cadenceKey } : row)),
    );
    setSheet(null);
  };

  const removeSchedule = () => {
    if (!sheet || typeof sheet !== 'object') return;
    setPriceRows((rows) => {
      const target = rows.find((row) => row.key === sheet.rowKey);
      if (!target || target.existing || rows.length < 2) return rows;
      return rows.filter((row) => row.key !== sheet.rowKey);
    });
    setSheet(null);
  };

  const handlePrimary = () => {
    if (blockReason) return;
    void Haptics.selectionAsync().catch(() => {});
    if (isEdit) {
      navigation.goBack();
      return;
    }
    setPhase('success');
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      title: isEdit ? 'Edit subscription' : 'New subscription',
    });
  }, [isEdit, navigation]);

  const sheetFooter = isDuration ? (
    <Button fullWidth title="Done" variant="surfaceLight" onPress={commitDuration} />
  ) : null;

  if (!featureEnabled) return null;

  if (isEdit && !planId) {
    return (
      <View style={styles.root}>
        <View style={styles.missing}>
          <SurfaceCard padding="md">
            <InlineCardError message="We could not open this subscription. Go back and try again." />
          </SurfaceCard>
        </View>
      </View>
    );
  }

  if (isEdit && isPending && !plan) {
    return (
      <View style={styles.root}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <SubscriptionPlanDetailSkeleton />
        </ScrollView>
      </View>
    );
  }

  if (isEdit && !plan?.id) {
    return (
      <View style={styles.root}>
        <View style={styles.missing}>
          <SurfaceCard padding="md">
            <InlineCardError
              message={
                errorMessage || 'We could not open this subscription. Go back and try again.'
              }
            />
          </SurfaceCard>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {phase === 'success' ? (
        <View style={styles.outcome}>
          <SubscriptionsCreatePlanOutcome
            phase="success"
            onDone={() => navigation.goBack()}
            onRetry={() => setPhase('form')}
          />
        </View>
      ) : (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
          style={styles.root}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.scroll}
          >
            <SurfaceTextField
              autoCapitalize="words"
              compact
              containerStyle={styles.fieldReset}
              label="Name"
              value={name}
              onChangeText={setName}
            />
            <SurfaceTextField
              autoCapitalize="sentences"
              compact
              containerStyle={styles.fieldReset}
              label="Description"
              placeholder="What's included each visit"
              value={description}
              onChangeText={setDescription}
            />

            <View style={styles.pricing}>
              <AppText style={styles.sectionLabel}>Pricing</AppText>
              <WhiteSegmentedTabs
                options={PRICING_MODES}
                value={pricingMode}
                onChange={selectMode}
              />
              <AppText style={styles.modeHelp}>
                {pricingMode === 'options'
                  ? 'Name each option and give it its own price.'
                  : 'Everyone pays the same.'}
              </AppText>

              {pricingMode === 'single' ? (
                <View style={styles.stack}>
                  <SurfaceCard outlined padding="none" style={styles.priceCard}>
                    <PlanVisitLengthRow embedded value={durationHHmm} onPress={openDuration} />
                    {priceRows.map((row) => (
                      <View key={row.key}>
                        <View style={styles.rowHairline} />
                        <PlanPriceLine
                          embedded
                          cadenceKey={row.cadenceKey}
                          priceText={row.priceText}
                          scheduleLocked={Boolean(row.existing)}
                          onChangePrice={(priceText) =>
                            setPriceRows((rows) =>
                              rows.map((item) =>
                                item.key === row.key ? { ...item, priceText } : item,
                              ),
                            )
                          }
                          onPressSchedule={() => setSheet({ kind: 'schedule', rowKey: row.key })}
                        />
                      </View>
                    ))}
                  </SurfaceCard>
                  {singleCanAdd ? (
                    <AddControl
                      label="Add schedule"
                      onPress={() =>
                        setPriceRows((rows) => [
                          ...rows,
                          createPriceRow(rows.map((row) => row.cadenceKey)),
                        ])
                      }
                    />
                  ) : null}
                </View>
              ) : (
                <View style={styles.stack}>
                  {options.map((option) => (
                    <PlanOptionSummaryRow
                      key={option.key}
                      option={option}
                      onPress={() => openOption(option, false)}
                    />
                  ))}
                  <AddControl label="Add option" onPress={() => openOption(blankOption(), true)} />
                </View>
              )}
            </View>
          </ScrollView>

          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
            <Button
              disabled={Boolean(blockReason)}
              fullWidth
              title={isEdit ? 'Save' : 'Create subscription'}
              variant="surfaceLight"
              onPress={handlePrimary}
            />
          </View>
        </KeyboardAvoidingView>
      )}

      <BottomSheetModal
        allowBackdropClose
        fitContent
        footer={sheetFooter}
        pageSheet={false}
        showCloseButton={false}
        showHeaderDivider
        stickyFooter={isDuration}
        title={isDuration ? 'Visit length' : 'Schedule'}
        visible={sheet != null}
        onRequestClose={() => setSheet(null)}
      >
        {isDuration ? (
          <PlanDurationPicker value={durationSelection} onChange={setDurationSelection} />
        ) : null}
        {isSchedule && scheduleRow ? (
          <PlanSchedulePicker
            canRemove={canRemoveSchedule}
            selectedKey={scheduleRow.cadenceKey}
            takenKeys={priceRows
              .filter((row) => row.key !== scheduleRow.key)
              .map((row) => row.cadenceKey)}
            onRemove={removeSchedule}
            onSelect={selectSchedule}
          />
        ) : null}
      </BottomSheetModal>
    </View>
  );
}

function AddControl({ label, onPress }) {
  const { colors } = useTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        hit: {
          alignSelf: 'flex-start',
          justifyContent: 'center',
          minHeight: 44,
        },
        face: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 6,
        },
        label: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 15,
          fontWeight: '600',
          letterSpacing: -0.1,
        },
      }),
    [colors],
  );

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={styles.hit}
      onPress={() => {
        void Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
    >
      {({ pressed }) => (
        <View style={[styles.face, pressed && { opacity: 0.6 }]}>
          <Ionicons color={colors.text} name="add" size={18} />
          <AppText style={styles.label}>{label}</AppText>
        </View>
      )}
    </Pressable>
  );
}
