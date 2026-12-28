import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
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
  useToast,
} from '../../../components/ui';
import { serviceDurationHHmmToMinutes } from '../../../components/ui/durationTime';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { ROUTES } from '../../../routes/routes';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { safeUserFacingMessage } from '../../../utils/safeUserFacingMessage';
import { PlanDurationPicker } from '../components/PlanDurationPicker';
import { PlanOptionSummaryRow } from '../components/PlanOptionSummaryRow';
import { PlanPriceLine } from '../components/PlanPriceLine';
import { PlanSchedulePicker } from '../components/PlanSchedulePicker';
import { PlanVisitLengthRow } from '../components/PlanVisitLengthRow';
import { SubscriptionPlanDetailSkeleton } from '../components/SubscriptionPlanDetailSkeleton';
import { SubscriptionsCreatePlanOutcome } from '../components/SubscriptionsCreatePlanOutcome';
import { PLAN_CADENCE_PRESETS } from '../constants/planCadence';
import { useMembershipPlan } from '../hooks/useMembershipCatalog';
import { useMembershipPlanWrites } from '../hooks/useMembershipPlanWrites';
import { useSubscriptionsAccess } from '../hooks/useSubscriptionsAccess';
import { planSchedulesToEditorValue } from '../utils/planScheduleDraft';
import { durationHHmmFromMinutes, priceOptionDraftsFromPlan } from '../utils/planPriceOptionsDraft';
import { previewPlanFromForm } from '../utils/previewPlanFromForm';
import { isLocalPlanPreview, saveLocalPlanPreview } from '../state/localPlanPreviews';
import {
  emptyOptionDraft,
  emptyPriceRow,
  offersFromPriceRows,
  optionDraftToWrite,
  optionDraftsToForm,
  priceRowsFromSchedules,
  subscriptionFormBlockReason,
} from '../utils/planFormDraft';

const DESCRIPTION_MAX_LENGTH = 1000;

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
 * Create and edit save through the membership plan API. A plan that only exists on this device stays local.
 */
export function SubscriptionPlanFormScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { featureEnabled } = useSubscriptionsAccess();
  const isEdit = route.params?.mode === 'edit';
  const planId = String(route.params?.planId ?? '').trim();
  const toast = useToast();
  const { plan, isPending, errorMessage, businessId } = useMembershipPlan(planId);
  const { createPlan, updatePlan, isCreating, isUpdating } = useMembershipPlanWrites({
    businessId,
  });

  const [phase, setPhase] = useState(/** @type {'form' | 'success'} */ ('form'));
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [durationHHmm, setDurationHHmm] = useState('01:00');
  const [pricingMode, setPricingMode] = useState(/** @type {null | 'single' | 'options'} */ (null));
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
        descriptionInput: {
          maxHeight: 180,
          minHeight: 96,
        },
        descriptionToolbar: {
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginTop: 8,
        },
        bulletButton: {
          alignItems: 'center',
          height: 32,
          justifyContent: 'center',
          width: 32,
        },
        charCount: {
          color: colors.textMuted,
          fontSize: 12,
        },
        pricing: {
          gap: 8,
        },
        sectionHead: {
          alignItems: 'center',
          flexDirection: 'row',
          minHeight: 22,
          width: '100%',
        },
        sectionLabelCol: {
          flex: 1,
          justifyContent: 'center',
          minWidth: 0,
        },
        sectionLabel: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 14,
          fontWeight: '500',
          letterSpacing: -0.1,
        },
        changeHit: {
          alignItems: 'center',
          justifyContent: 'center',
          marginLeft: 12,
          minHeight: 32,
        },
        changeLabel: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 14,
          fontWeight: '600',
          letterSpacing: -0.1,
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
      const next = options.filter((option) => option.key !== result.key);
      setOptions(next);
      if (next.length === 0) setPricingMode(null);
    } else if (result.type === 'save' && result.option?.key) {
      setPricingMode('options');
      setOptions((list) => {
        const exists = list.some((option) => option.key === result.option.key);
        return exists
          ? list.map((option) => (option.key === result.option.key ? result.option : option))
          : [...list, result.option];
      });
    }
    navigation.setParams({ optionResult: undefined });
  }, [navigation, options, route.params?.optionResult]);

  const selectMode = (next) => {
    void Haptics.selectionAsync().catch(() => {});
    if (next === 'options') {
      if (options.length > 0) {
        setPricingMode('options');
        return;
      }
      navigation.navigate(ROUTES.SUBSCRIPTION_PLAN_OPTION, {
        option: blankOption(),
        isNew: true,
        namePlaceholder: t('subscriptions.placeholderSedan', { defaultValue: 'Sedan' }),
        others: [],
      });
      return;
    }
    setPricingMode('single');
  };

  const clearMode = () => {
    void Haptics.selectionAsync().catch(() => {});
    setPricingMode(null);
  };

  const insertBulletPoint = () => {
    setDescription((current) => {
      const text = String(current ?? '');
      if (text.length >= DESCRIPTION_MAX_LENGTH) return text;
      if (text.trim().length === 0) return '• ';
      const needsLineBreak = !text.endsWith('\n');
      return `${text}${needsLineBreak ? '\n' : ''}• `.slice(0, DESCRIPTION_MAX_LENGTH);
    });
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
      namePlaceholder:
        isNew && options.length > 0
          ? t('subscriptions.placeholderSuv', { defaultValue: 'SUV' })
          : t('subscriptions.placeholderSedan', { defaultValue: 'Sedan' }),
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

  const writeDraft = () => {
    const minutes = serviceDurationHHmmToMinutes(durationHHmm);
    return {
      name,
      description,
      visitDurationMinutes: minutes > 0 ? minutes : 60,
      pricingMode,
      offeredSchedules: pricingMode === 'single' ? offersFromPriceRows(priceRows) : [],
      priceOptions:
        pricingMode === 'options' ? options.map(optionDraftToWrite).filter(Boolean) : [],
    };
  };

  const handlePrimary = async () => {
    if (blockReason || isCreating || isUpdating) return;
    void Haptics.selectionAsync().catch(() => {});
    if (isEdit) {
      if (isLocalPlanPreview(planId)) {
        saveLocalPlanPreview(
          previewPlanFromForm({
            id: planId,
            name,
            description,
            durationHHmm,
            pricingMode,
            priceRows,
            options,
          }),
        );
        navigation.goBack();
        return;
      }
      try {
        await updatePlan({ planId, draft: writeDraft() });
        toast.success(t('subscriptions.saved'));
        navigation.goBack();
      } catch (error) {
        toast.error(
          safeUserFacingMessage(error, {
            fallback: t('subscriptions.couldNotSave', {
              defaultValue: 'Could not save this subscription. Try again.',
            }),
          }),
        );
      }
      return;
    }

    try {
      await createPlan(writeDraft());
      setPhase('success');
    } catch (error) {
      toast.error(
        safeUserFacingMessage(error, {
          fallback: t('subscriptions.couldNotCreate', {
            defaultValue: 'Could not create this subscription. Try again.',
          }),
        }),
      );
    }
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      title: isEdit
        ? t('subscriptions.editSubscription', { defaultValue: 'Edit subscription' })
        : t('nav.newSubscription'),
    });
  }, [isEdit, navigation, t]);

  const sheetFooter = isDuration ? (
    <Button fullWidth title={t('common.done')} variant="surfaceLight" onPress={commitDuration} />
  ) : null;

  if (!featureEnabled) return null;

  if (isEdit && !planId) {
    return (
      <View style={styles.root}>
        <View style={styles.missing}>
          <SurfaceCard padding="md">
            <InlineCardError
              message={t('subscriptions.couldNotOpen', {
                defaultValue: 'We could not open this subscription. Go back and try again.',
              })}
            />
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
                errorMessage ||
                t('subscriptions.couldNotOpen', {
                  defaultValue: 'We could not open this subscription. Go back and try again.',
                })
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
              label={t('subscriptions.name', { defaultValue: 'Name' })}
              value={name}
              onChangeText={setName}
            />
            <View>
              <SurfaceTextField
                autoCapitalize="sentences"
                compact
                containerStyle={styles.fieldReset}
                label={t('subscriptions.description', { defaultValue: 'Description' })}
                maxLength={DESCRIPTION_MAX_LENGTH}
                multiline
                placeholder={t('subscriptions.descriptionPlaceholder', {
                  defaultValue: "What's included each visit",
                })}
                style={styles.descriptionInput}
                textAlignVertical="top"
                value={description}
                onChangeText={(text) =>
                  setDescription(String(text ?? '').slice(0, DESCRIPTION_MAX_LENGTH))
                }
              />
              <View style={styles.descriptionToolbar}>
                <Pressable
                  accessibilityLabel={t('subscriptions.insertBullet', {
                    defaultValue: 'Insert bullet point',
                  })}
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={insertBulletPoint}
                >
                  <View style={styles.bulletButton}>
                    <Ionicons color={colors.textMuted} name="list-outline" size={18} />
                  </View>
                </Pressable>
                {description.length >= DESCRIPTION_MAX_LENGTH - 40 ? (
                  <AppText style={styles.charCount}>
                    {description.length}/{DESCRIPTION_MAX_LENGTH}
                  </AppText>
                ) : (
                  <View />
                )}
              </View>
            </View>

            <View style={styles.pricing}>
              <View style={styles.sectionHead}>
                <View style={styles.sectionLabelCol}>
                  <AppText style={styles.sectionLabel}>
                    {t('subscriptions.priceOptions', { defaultValue: 'Price options' })}
                  </AppText>
                </View>
                {!isEdit && pricingMode ? (
                  <Pressable
                    accessibilityLabel={t('subscriptions.changePriceOptions', {
                      defaultValue: 'Change price options',
                    })}
                    accessibilityRole="button"
                    hitSlop={8}
                    onPress={clearMode}
                  >
                    {({ pressed }) => (
                      <View style={[styles.changeHit, pressed && { opacity: 0.6 }]}>
                        <AppText style={styles.changeLabel}>
                          {t('subscriptions.change', { defaultValue: 'Change' })}
                        </AppText>
                      </View>
                    )}
                  </Pressable>
                ) : null}
              </View>

              {!pricingMode || (pricingMode === 'options' && options.length === 0) ? (
                !isEdit ? (
                  <PricingChoice onSelect={selectMode} />
                ) : null
              ) : null}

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
                      label={t('subscriptions.addSchedule', { defaultValue: 'Add schedule' })}
                      onPress={() =>
                        setPriceRows((rows) => [
                          ...rows,
                          createPriceRow(rows.map((row) => row.cadenceKey)),
                        ])
                      }
                    />
                  ) : null}
                </View>
              ) : null}

              {pricingMode === 'options' && options.length > 0 ? (
                <View style={styles.stack}>
                  {options.map((option) => (
                    <PlanOptionSummaryRow
                      key={option.key}
                      option={option}
                      onPress={() => openOption(option, false)}
                    />
                  ))}
                  <AddControl
                    label={t('subscriptions.addOption', { defaultValue: 'Add option' })}
                    onPress={() => openOption(blankOption(), true)}
                  />
                </View>
              ) : null}
            </View>
          </ScrollView>

          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
            <Button
              disabled={Boolean(blockReason) || isCreating || isUpdating}
              fullWidth
              loading={isCreating || isUpdating}
              title={
                isEdit
                  ? t('common.save')
                  : t('subscriptions.createSubscription', {
                      defaultValue: 'Create subscription',
                    })
              }
              variant="surfaceLight"
              onPress={() => {
                void handlePrimary();
              }}
            />
          </View>
        </KeyboardAvoidingView>
      )}

      <BottomSheetModal
        allowBackdropClose
        fitContent
        footer={sheetFooter}
        pageSheet={false}
        showCloseButton
        showHeaderDivider
        stickyFooter={isDuration}
        title={
          isDuration
            ? t('subscriptions.visitLength', { defaultValue: 'Visit length' })
            : t('subscriptions.schedule', { defaultValue: 'Schedule' })
        }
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

function PricingChoice({ onSelect }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const choices = [
    {
      id: 'single',
      title: t('subscriptions.onePrice', { defaultValue: 'One price' }),
      detail: t('subscriptions.onePriceDetail', { defaultValue: 'Everyone pays the same.' }),
    },
    {
      id: 'options',
      title: t('subscriptions.multiplePrices', { defaultValue: 'Multiple prices' }),
      detail: t('subscriptions.multiplePricesDetail', {
        defaultValue: 'Each option has its own price.',
      }),
    },
  ];
  const styles = useMemo(
    () =>
      StyleSheet.create({
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          minHeight: 64,
          paddingHorizontal: 16,
          paddingVertical: 12,
          width: '100%',
        },
        pressed: {
          backgroundColor: colors.buttonGhostPressed,
        },
        copy: {
          flex: 1,
          gap: 2,
          justifyContent: 'center',
          minWidth: 0,
        },
        title: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        detail: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 14,
          fontWeight: '500',
          letterSpacing: -0.1,
        },
        chevron: {
          alignItems: 'center',
          justifyContent: 'center',
          marginLeft: 8,
          width: 22,
        },
        hairline: {
          backgroundColor: colors.border,
          height: StyleSheet.hairlineWidth,
          marginLeft: 16,
        },
        card: {
          overflow: 'hidden',
        },
      }),
    [colors],
  );

  return (
    <SurfaceCard outlined padding="none" style={styles.card}>
      {choices.map((choice, index) => (
        <View key={choice.id}>
          {index > 0 ? <View style={styles.hairline} /> : null}
          <Pressable
            accessibilityLabel={choice.title}
            accessibilityRole="button"
            onPress={() => onSelect(choice.id)}
          >
            {({ pressed }) => (
              <View style={[styles.row, pressed && styles.pressed]}>
                <View style={styles.copy}>
                  <AppText style={styles.title}>{choice.title}</AppText>
                  <AppText style={styles.detail}>{choice.detail}</AppText>
                </View>
                <View style={styles.chevron}>
                  <Ionicons color={colors.textMuted} name="chevron-forward" size={18} />
                </View>
              </View>
            )}
          </Pressable>
        </View>
      ))}
    </SurfaceCard>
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
