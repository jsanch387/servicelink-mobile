import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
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
  AppTextInput,
  Button,
  InlineCardError,
  SurfaceCard,
  SurfaceTextField,
  useToast,
} from '../../../components/ui';
import { serviceDurationHHmmToMinutes } from '../../../components/ui/durationTime';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { safeUserFacingMessage } from '../../../utils/safeUserFacingMessage';
import { SubscriptionPlanDetailSkeleton } from '../components/SubscriptionPlanDetailSkeleton';
import { SubscriptionsCreatePlanOutcome } from '../components/SubscriptionsCreatePlanOutcome';
import { PlanPricingEditor } from '../components/PlanPricingEditor';
import { SUBSCRIPTION_SAVE_SUCCESS } from '../constants';
import { useMembershipPlan } from '../hooks/useMembershipCatalog';
import { useMembershipPlanWrites } from '../hooks/useMembershipPlanWrites';
import { useSubscriptionsAccess } from '../hooks/useSubscriptionsAccess';
import { planSchedulesToEditorValue } from '../utils/planScheduleDraft';
import { durationHHmmFromMinutes, priceOptionDraftsFromPlan } from '../utils/planPriceOptionsDraft';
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
const DEFAULT_DURATION_HHMM = '01:00';

function insertBulletPoint(text, maxLength) {
  const current = String(text ?? '');
  if (current.length >= maxLength) return current;
  if (current.trim().length === 0) return '• ';
  const needsLineBreak = !current.endsWith('\n');
  return `${current}${needsLineBreak ? '\n' : ''}• `.slice(0, maxLength);
}

/**
 * Full-screen create or edit for a membership plan.
 * Route params: `{ mode?: 'create' | 'edit', planId?: string }`.
 */
export function SubscriptionPlanFormScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { featureEnabled } = useSubscriptionsAccess();
  const isEdit = route.params?.mode === 'edit';
  const planId = String(route.params?.planId ?? '').trim();

  const { plan, businessId, isPending, errorMessage } = useMembershipPlan(planId);
  const { createPlan, updatePlan, isUpdating } = useMembershipPlanWrites({ businessId });

  const [phase, setPhase] = useState(
    /** @type {'form' | 'pending' | 'success' | 'error'} */ ('form'),
  );
  const [submitError, setSubmitError] = useState(/** @type {string | null} */ (null));
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [durationHHmm, setDurationHHmm] = useState(DEFAULT_DURATION_HHMM);
  const [pricingMode, setPricingMode] = useState(/** @type {'single' | 'options'} */ ('single'));
  const [priceRows, setPriceRows] = useState(() => [emptyPriceRow()]);
  const [options, setOptions] = useState(() => [emptyOptionDraft()]);
  const seededFor = useRef('');
  const allowLeave = useRef(false);
  const isOutcome = !isEdit && phase !== 'form';
  const busy = phase === 'pending' || isUpdating;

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
          gap: 22,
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
        descriptionLabelRow: {
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginBottom: 8,
          minHeight: 22,
        },
        descriptionLabelCol: {
          flex: 1,
          minWidth: 0,
        },
        sectionLabel: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 14,
          fontWeight: '500',
        },
        optional: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 13,
          fontWeight: '500',
        },
        descriptionCard: {
          backgroundColor: colors.cardSurface,
          borderColor: colors.border,
          borderRadius: 16,
          borderWidth: 1,
          minHeight: 120,
          paddingHorizontal: 14,
          paddingVertical: 12,
        },
        descriptionInput: {
          color: colors.inputText ?? colors.text,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 16,
          fontWeight: '500',
          letterSpacing: -0.15,
          lineHeight: 22,
          minHeight: 96,
          padding: 0,
          textAlignVertical: 'top',
          width: '100%',
        },
        descriptionToolbar: {
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginTop: 10,
          paddingHorizontal: 2,
        },
        bulletButton: {
          alignItems: 'center',
          height: 44,
          justifyContent: 'center',
          width: 44,
        },
        charCount: {
          fontSize: 12,
        },
        footer: {
          gap: 8,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 10,
        },
        hint: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 13,
          fontWeight: '500',
          lineHeight: 18,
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
    setName(String(plan.name ?? ''));
    setDescription(String(plan.description ?? ''));
    setDurationHHmm(durationHHmmFromMinutes(plan.visitDurationMinutes));
    if (named.length > 0) {
      setPricingMode('options');
      setOptions(optionDraftsToForm(named));
      setPriceRows([emptyPriceRow()]);
    } else {
      setPricingMode('single');
      setPriceRows(priceRowsFromSchedules(planSchedulesToEditorValue(plan.offeredSchedules)));
      setOptions([emptyOptionDraft()]);
    }
  }, [isEdit, plan]);

  const blockReason = subscriptionFormBlockReason({
    name,
    pricingMode,
    priceRows,
    options,
  });
  const showDescriptionCharCount = description.length >= DESCRIPTION_MAX_LENGTH;

  const draftPayload = () => {
    const writtenOptions = options.map((option) => optionDraftToWrite(option)).filter(Boolean);
    const namedDuration =
      writtenOptions[0]?.visitDurationMinutes ?? serviceDurationHHmmToMinutes(durationHHmm);
    return {
      name: String(name).trim(),
      description: String(description).trim(),
      visitDurationMinutes:
        pricingMode === 'options' ? namedDuration : serviceDurationHHmmToMinutes(durationHHmm),
      pricingMode,
      offeredSchedules: pricingMode === 'single' ? offersFromPriceRows(priceRows) : [],
      priceOptions: pricingMode === 'options' ? writtenOptions : [],
      serviceName: '',
    };
  };

  const selectMode = (next) => {
    const modeNext = next === 'options' ? 'options' : 'single';
    setPricingMode(modeNext);
    if (modeNext === 'options' && options.length === 0) {
      setOptions([emptyOptionDraft()]);
    }
  };

  const handleSave = () => {
    if (blockReason || busy) return;
    if (isEdit) {
      void updatePlan({ planId, draft: draftPayload() })
        .then(() => {
          allowLeave.current = true;
          toast.success(SUBSCRIPTION_SAVE_SUCCESS);
          navigation.goBack();
        })
        .catch((e) => {
          toast.error(safeUserFacingMessage(e, { fallback: 'Could not save. Try again.' }));
        });
      return;
    }
    setPhase('pending');
    setSubmitError(null);
    void Promise.resolve(createPlan(draftPayload()))
      .then(() => {
        setPhase('success');
      })
      .catch((e) => {
        setSubmitError(
          safeUserFacingMessage(e, { fallback: 'Could not create subscription. Try again.' }),
        );
        setPhase('error');
      });
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      title: isEdit ? 'Edit subscription' : 'New subscription',
      gestureEnabled: !busy,
      headerBackVisible: !busy,
    });
  }, [busy, isEdit, navigation]);

  useEffect(() => {
    const sub = navigation.addListener('beforeRemove', (event) => {
      if (allowLeave.current || !busy) return;
      event.preventDefault();
    });
    return sub;
  }, [busy, navigation]);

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
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
        style={styles.root}
      >
        {isOutcome ? (
          <View style={styles.outcome}>
            <SubscriptionsCreatePlanOutcome
              errorMessage={submitError}
              phase={phase}
              onDone={() => {
                allowLeave.current = true;
                navigation.goBack();
              }}
              onRetry={() => {
                setSubmitError(null);
                setPhase('form');
              }}
            />
          </View>
        ) : (
          <>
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
                placeholder="Exterior Wash"
                value={name}
                onChangeText={setName}
              />

              <View>
                <View style={styles.descriptionLabelRow}>
                  <View style={styles.descriptionLabelCol}>
                    <AppText style={styles.sectionLabel}>Description</AppText>
                  </View>
                  <AppText style={styles.optional}>Optional</AppText>
                </View>
                <View style={styles.descriptionCard}>
                  <AppTextInput
                    maxLength={DESCRIPTION_MAX_LENGTH}
                    multiline
                    placeholder="What’s included each visit"
                    placeholderTextColor={colors.placeholder}
                    style={styles.descriptionInput}
                    value={description}
                    onChangeText={(text) =>
                      setDescription(String(text ?? '').slice(0, DESCRIPTION_MAX_LENGTH))
                    }
                  />
                </View>
                <View style={styles.descriptionToolbar}>
                  <Pressable
                    accessibilityLabel="Insert bullet point"
                    accessibilityRole="button"
                    hitSlop={8}
                    style={styles.bulletButton}
                    onPress={() =>
                      setDescription((current) =>
                        insertBulletPoint(current, DESCRIPTION_MAX_LENGTH),
                      )
                    }
                  >
                    <Ionicons color={colors.textMuted} name="list-outline" size={18} />
                  </Pressable>
                  {showDescriptionCharCount ? (
                    <AppText style={[styles.charCount, { color: colors.textMuted }]}>
                      {description.length}/{DESCRIPTION_MAX_LENGTH}
                    </AppText>
                  ) : (
                    <View />
                  )}
                </View>
              </View>

              <PlanPricingEditor
                durationHHmm={durationHHmm}
                mode={pricingMode}
                options={options}
                priceRows={priceRows}
                onDurationChange={setDurationHHmm}
                onModeChange={selectMode}
                onOptionsChange={setOptions}
                onPriceRowsChange={setPriceRows}
              />
            </ScrollView>

            <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
              {blockReason ? <AppText style={styles.hint}>{blockReason}</AppText> : null}
              <Button
                disabled={Boolean(blockReason) || busy}
                fullWidth
                loading={busy}
                title={isEdit ? 'Save' : 'Create'}
                variant="surfaceLight"
                onPress={handleSave}
              />
            </View>
          </>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}
