import Constants from 'expo-constants';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button, InlineCardError } from '../../../components/ui';
import { safeUserFacingMessage } from '../../../utils/safeUserFacingMessage';
import {
  getSpecialtyLabel,
  sanitizeBusinessSpecialties,
  specialtiesAllowedForBusinessType,
  resolveBusinessSpecialties,
} from '../../../constants/businessSpecialties';
import { isAllowedBusinessTypeValue } from '../../../constants/businessTypes';
import { useTheme } from '../../../theme';
import { useAuth } from '../../auth';
import { useBusinessAvailability } from '../../availability/hooks/useBusinessAvailability';
import { buildAvailabilityUiFromPreset } from '../../availability/utils/availabilityModel';
import { fetchBusinessProfileForUser } from '../../home/api/homeDashboard';
import { getBookingLinkDisplay } from '../../home/utils/bookingLink';
import { sanitizeBusinessSlugForSave } from '../../more/utils/businessSlug';
import { fetchBusinessServices } from '../../services/api/services';
import { queryClient } from '../../../lib/queryClient';
import { posthog } from '../../../lib/posthog';
import { posthogLog } from '../../../lib/posthogLogs';
import { BOOKING_LINK_QUERY_KEY } from '../../bookingLink/queryKeys';
import { accountSettingsQueryKey } from '../../more/queryKeys';
import { resolveStripeMobileCheckoutOrigin } from '../../../lib/stripeMobileCheckoutOrigin';
import { completeOnboardingV2 } from '../api/completeOnboardingV2';
import {
  MAX_ONBOARDING_BUSINESS_NAME_LENGTH,
  MAX_ONBOARDING_SERVICE_DESCRIPTION_LENGTH,
  MAX_ONBOARDING_SERVICE_NAME_LENGTH,
  MAX_ONBOARDING_SERVICE_PRICE_INPUT_LENGTH,
} from '../constants/onboardingInputLimits';
import {
  clearPendingBookingLinkNavigation,
  setPendingNavigateToBookingLink,
} from '../constants/postOnboardingNavigation';
import {
  saveOnboardingStep1,
  saveOnboardingStep2Services,
  saveOnboardingStep3Availability,
  saveOnboardingStep4Slug,
} from '../api/onboardingV2Api';
import { fillOnboardingServiceDescription } from '../utils/buildOnboardingServiceDraft';
import { shouldShowOnboardingWelcome } from '../utils/shouldShowOnboardingWelcome';
import { refetchOnboardingAfterActivation } from '../utils/refetchOnboardingAfterActivation';
import { WeeklyScheduleSection } from '../../availability/components/WeeklyScheduleSection';
import { OnboardingBusinessStepCard } from '../components/OnboardingBusinessStepCard';
import { OnboardingProgressStepper } from '../components/OnboardingProgressStepper';
import { OnboardingServicesStep } from '../components/OnboardingServicesStep';
import { OnboardingSlugStep } from '../components/OnboardingSlugStep';
import { OnboardingTrialStep } from '../components/OnboardingTrialStep';
import { OnboardingWelcomeView } from '../components/OnboardingWelcomeView';
import { useOnboardingGate } from '../context/OnboardingGateContext';

const STEP_COUNT = 5;

const STEP_TITLE_KEYS = [
  'onboarding.stepBusiness',
  'onboarding.stepService',
  'onboarding.stepSchedule',
  'onboarding.stepLink',
  'onboarding.stepLive',
];

const STEP_SUBTITLE_KEYS = [
  null,
  'onboarding.addOneService',
  'onboarding.setHours',
  'onboarding.linkYouShare',
  'onboarding.goLiveShare',
];

function isValidBusinessType(value) {
  return isAllowedBusinessTypeValue(value);
}

function centsToPriceInput(cents) {
  const n = Number(cents);
  if (!Number.isFinite(n)) {
    return '';
  }
  return String(n / 100);
}

export function OnboardingScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { session, user } = useAuth();
  const userId = user?.id ?? null;
  const {
    refetchOnboarding,
    onboardingStep,
    isOnboardingProfileLoaded,
    profileLoadError,
    beginPostActivationHandoff,
    endPostActivationHandoff,
  } = useOnboardingGate();
  const [stepIndex, setStepIndex] = useState(0);
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [specialties, setSpecialties] = useState([]);
  const [stepError, setStepError] = useState('');
  const [step1Submitting, setStep1Submitting] = useState(false);
  const [activateSubmitting, setActivateSubmitting] = useState(false);
  const [remoteStepSaving, setRemoteStepSaving] = useState(false);

  const availabilityBoot = useBusinessAvailability();
  const monFriPreset = useMemo(() => buildAvailabilityUiFromPreset('mon_fri_9_5'), []);
  const [servicesList, setServicesList] = useState([]);
  const [schedulePreset, setSchedulePreset] = useState(monFriPreset.selectedPreset);
  const [dayEnabledMap, setDayEnabledMap] = useState(() => ({ ...monFriPreset.dayEnabledMap }));
  const [dayTimeRanges, setDayTimeRanges] = useState(() => ({ ...monFriPreset.dayTimeRanges }));
  const [linkSlugDraft, setLinkSlugDraft] = useState('');
  const [showWelcome, setShowWelcome] = useState(false);

  const seededAvailRef = useRef(false);
  const slugSeededRef = useRef(false);
  const prevStepIndexRef = useRef(0);
  const didHydrateStepFromServerRef = useRef(false);
  const scrollViewRef = useRef(null);
  const servicesStepRef = useRef(null);

  /** One ScrollView for all steps — reset offset on step change so each step starts at the top. */
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      scrollViewRef.current?.scrollTo({ x: 0, y: 0, animated: false });
    });
    return () => cancelAnimationFrame(id);
  }, [stepIndex]);

  useEffect(() => {
    didHydrateStepFromServerRef.current = false;
    setShowWelcome(false);
  }, [userId]);

  /**
   * Resume once from `profiles.onboarding_step` when the profile query succeeds.
   * After that, step changes are driven by Next/Back + explicit advances so going back
   * and re-saving does not fight a "server target > local" sync.
   */
  useEffect(() => {
    if (profileLoadError || !isOnboardingProfileLoaded) {
      return;
    }
    if (didHydrateStepFromServerRef.current) {
      return;
    }
    didHydrateStepFromServerRef.current = true;
    const target = Math.min(STEP_COUNT - 1, Math.max(0, onboardingStep - 1));
    setStepIndex(target);
    setShowWelcome(shouldShowOnboardingWelcome(onboardingStep));
  }, [profileLoadError, isOnboardingProfileLoaded, onboardingStep]);

  /** Whenever we land on Services, reload from the server so Back / reload shows saved rows. */
  useEffect(() => {
    const businessId = availabilityBoot.businessId;
    if (stepIndex !== 1 || !businessId) {
      return;
    }
    let cancelled = false;
    (async () => {
      const { data, error } = await fetchBusinessServices(businessId);
      if (cancelled || error) {
        return;
      }
      if (!Array.isArray(data) || data.length === 0) {
        setServicesList([]);
        return;
      }
      setServicesList(
        data.map((row) => ({
          id: String(row.id),
          name: String(row.name ?? '').trim(),
          description: String(row.description ?? '').trim(),
          priceInput: centsToPriceInput(row.price_cents),
          durationMinutes: Math.max(30, Number(row.duration_minutes) || 60),
        })),
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [stepIndex, availabilityBoot.businessId]);

  /** Business step: fill name + type from `business_profiles` when returning or after reload. */
  useEffect(() => {
    if (stepIndex !== 0 || !userId) {
      return;
    }
    let cancelled = false;
    (async () => {
      const { data, error } = await fetchBusinessProfileForUser(userId);
      if (cancelled || error || !data?.id) {
        return;
      }
      const name = String(data.business_name ?? '').trim();
      const type = String(data.business_type ?? '').trim();
      const nextSpecialties = resolveBusinessSpecialties(type, data.specialties);
      setBusinessName((prev) => (name ? name : prev));
      setBusinessType((prev) => (type ? type : prev));
      if (nextSpecialties.length) {
        setSpecialties((prev) => (prev.length ? prev : nextSpecialties));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [stepIndex, userId]);

  /**
   * Hydrate schedule from React Query when opening the step (e.g. reload or Services → Schedule).
   * When returning from Link (step 3), keep parent state so unsaved or in-memory edits are not
   * replaced by a stale cached `availabilityBoot.model` before refetch completes.
   */
  useEffect(() => {
    const from = prevStepIndexRef.current;
    prevStepIndexRef.current = stepIndex;

    if (stepIndex !== 2) {
      seededAvailRef.current = false;
      return;
    }

    if (availabilityBoot.isLoading) {
      return;
    }

    if (from === 3) {
      seededAvailRef.current = true;
      return;
    }

    if (seededAvailRef.current) {
      return;
    }

    const m = availabilityBoot.model;
    setSchedulePreset(m.selectedPreset ?? 'mon_fri_9_5');
    setDayEnabledMap({ ...m.dayEnabledMap });
    setDayTimeRanges({ ...m.dayTimeRanges });
    seededAvailRef.current = true;
  }, [stepIndex, availabilityBoot.isLoading, availabilityBoot.model]);

  useEffect(() => {
    if (stepIndex !== 3) {
      slugSeededRef.current = false;
    }
  }, [stepIndex]);

  useEffect(() => {
    if (stepIndex !== 3 || !userId || slugSeededRef.current) {
      return;
    }
    slugSeededRef.current = true;
    let cancelled = false;
    (async () => {
      const { data } = await fetchBusinessProfileForUser(userId);
      if (cancelled) {
        return;
      }
      const raw = data?.business_slug;
      if (raw != null && String(raw).trim()) {
        setLinkSlugDraft((prev) => (String(prev ?? '').trim() ? prev : String(raw).trim()));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [stepIndex, userId]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: {
          flex: 1,
          backgroundColor: colors.shell,
        },
        stepperHeader: {
          paddingBottom: 4,
          paddingHorizontal: 16,
          paddingTop: 8,
        },
        scroll: {
          flex: 1,
        },
        scrollContent: {
          flexGrow: 1,
          paddingBottom: 12,
          paddingHorizontal: 16,
          paddingTop: 0,
        },
        mainBody: {
          flex: 1,
        },
        actionsBar: {
          backgroundColor: colors.shell,
          borderTopColor: colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          gap: 12,
          paddingBottom: 8,
          paddingHorizontal: 16,
          paddingTop: 12,
        },
        loadErrorBox: {
          marginBottom: 16,
        },
        loadErrorRetry: {
          marginTop: 12,
        },
        headingGroup: {
          marginBottom: 20,
        },
        title: {
          color: colors.text,
          fontSize: 22,
          fontWeight: '700',
          letterSpacing: -0.3,
          textAlign: 'left',
        },
        subtitle: {
          color: colors.textMuted,
          fontSize: 15,
          lineHeight: 21,
          marginTop: 4,
          textAlign: 'left',
        },
        /** Same size as `title`; one weight step heavier (800 vs 700). */
        goLiveTitle: {
          fontWeight: '800',
        },
        goLiveInlineEmph: {
          color: colors.text,
          fontWeight: '700',
        },
        copy: {
          color: colors.textMuted,
          fontSize: 16,
          lineHeight: 24,
          textAlign: 'left',
        },
        stepErrorWrap: {
          marginBottom: 12,
        },
        row: {
          flexDirection: 'row',
          gap: 12,
        },
        flex: {
          flex: 1,
        },
      }),
    [colors],
  );

  const goNext = async () => {
    if (stepIndex === 0) {
      const name = businessName.trim();
      if (!name) {
        setStepError(t('onboarding.enterBusinessName'));
        return;
      }
      if (name.length > MAX_ONBOARDING_BUSINESS_NAME_LENGTH) {
        setStepError(
          t('onboarding.businessNameTooLong', { count: MAX_ONBOARDING_BUSINESS_NAME_LENGTH }),
        );
        return;
      }
      if (!isValidBusinessType(businessType)) {
        setStepError(t('onboarding.chooseIndustry'));
        return;
      }
      if (sanitizeBusinessSpecialties(specialties).length === 0) {
        setStepError(t('onboarding.pickSpecialties'));
        return;
      }
      setStepError('');
      setStep1Submitting(true);
      const res = await saveOnboardingStep1({
        businessName: name,
        businessType,
        specialties,
      });
      setStep1Submitting(false);
      if (!res.ok) {
        setStepError(safeUserFacingMessage(res.error, { fallback: t('onboarding.couldNotSave') }));
        return;
      }
      await refetchOnboarding();
      setStepIndex((i) => Math.min(STEP_COUNT - 1, i + 1));
      return;
    }

    if (stepIndex === 1) {
      const list = (servicesStepRef.current?.commitDraftIfNeeded() ?? servicesList).map(
        fillOnboardingServiceDescription,
      );
      if (list.length === 0) {
        setStepError(t('onboarding.addServiceToContinue'));
        return;
      }
      for (const s of list) {
        const n = String(s?.name ?? '').trim();
        const d = String(s?.description ?? '').trim();
        const p = String(s?.priceInput ?? '')
          .replace(/\$/g, '')
          .trim();
        if (n.length > MAX_ONBOARDING_SERVICE_NAME_LENGTH) {
          setStepError(
            t('onboarding.serviceNameTooLong', { count: MAX_ONBOARDING_SERVICE_NAME_LENGTH }),
          );
          return;
        }
        if (d.length > MAX_ONBOARDING_SERVICE_DESCRIPTION_LENGTH) {
          setStepError(
            t('onboarding.descriptionTooLong', {
              count: MAX_ONBOARDING_SERVICE_DESCRIPTION_LENGTH,
            }),
          );
          return;
        }
        if (p.length > MAX_ONBOARDING_SERVICE_PRICE_INPUT_LENGTH) {
          setStepError(t('onboarding.priceTooLong'));
          return;
        }
      }
      setStepError('');
      setRemoteStepSaving(true);
      const res = await saveOnboardingStep2Services({
        services: list.map((s) => ({
          name: s.name,
          description: s.description,
          priceInput: s.priceInput,
          durationMinutes: s.durationMinutes,
        })),
      });
      setRemoteStepSaving(false);
      if (!res.ok) {
        setStepError(
          safeUserFacingMessage(res.error, { fallback: t('onboarding.couldNotSaveServices') }),
        );
        return;
      }
      await refetchOnboarding();
      setStepIndex((i) => Math.min(STEP_COUNT - 1, i + 1));
      return;
    }

    if (stepIndex === 2) {
      setStepError('');
      setRemoteStepSaving(true);
      const res = await saveOnboardingStep3Availability({
        dayEnabledMap,
        dayTimeRanges,
        selectedPreset: schedulePreset,
      });
      setRemoteStepSaving(false);
      if (!res.ok) {
        setStepError(
          safeUserFacingMessage(res.error, { fallback: t('onboarding.couldNotSaveAvailability') }),
        );
        return;
      }
      await refetchOnboarding();
      await availabilityBoot.refetch();
      setStepIndex((i) => Math.min(STEP_COUNT - 1, i + 1));
      return;
    }

    if (stepIndex === 3) {
      const slug = sanitizeBusinessSlugForSave(linkSlugDraft);
      if (!slug) {
        setStepError(t('onboarding.chooseLink'));
        return;
      }
      setStepError('');
      setRemoteStepSaving(true);
      const res = await saveOnboardingStep4Slug({ slugRaw: linkSlugDraft });
      setRemoteStepSaving(false);
      if (!res.ok) {
        setStepError(
          safeUserFacingMessage(res.error, { fallback: t('onboarding.couldNotSaveLink') }),
        );
        return;
      }
      await refetchOnboarding();
      await availabilityBoot.refetch();
      setStepIndex((i) => Math.min(STEP_COUNT - 1, i + 1));
      return;
    }

    // Step 5 activates the link from the trial card, not this handler.
    if (stepIndex >= STEP_COUNT - 1) {
      return;
    }
    setStepIndex((i) => Math.min(i + 1, STEP_COUNT - 1));
  };

  const onActivateLinkPress = useCallback(async () => {
    const token = session?.access_token ?? null;
    if (!token) {
      Alert.alert(t('onboarding.signInRequired'), t('onboarding.pleaseSignInAgain'));
      return;
    }
    if (!userId) {
      Alert.alert(t('onboarding.signInRequired'), t('onboarding.pleaseSignInAgain'));
      return;
    }

    setActivateSubmitting(true);
    try {
      const serverComplete = await completeOnboardingV2(token);
      if ('error' in serverComplete) {
        let body = serverComplete.userMessage;
        if (__DEV__ && serverComplete.httpStatus === 404) {
          body +=
            '\n\nDev: add POST /api/onboarding-v2/complete on your web app (onboarding welcome email contract).';
        }
        if (__DEV__ && serverComplete.httpStatus === 0 && Constants.isDevice) {
          const tried = resolveStripeMobileCheckoutOrigin() ?? '(no origin)';
          body += `\n\nDev: could not reach your web API (${tried}). On a physical phone, set EXPO_PUBLIC_WEB_APP_URL to your computer's LAN IP (not localhost) and restart Expo.`;
        }
        Alert.alert(t('onboarding.couldNotActivate'), body);
        return;
      }
      posthog?.capture('onboarding_completed');
      posthogLog.info('onboarding activated', {
        event: 'onboarding.activated',
        outcome: 'success',
      });
      // Cover the shell before profile refetch flips `needsOnboarding` — otherwise Home flashes for a frame.
      beginPostActivationHandoff();
      try {
        await refetchOnboarding();
        await queryClient.invalidateQueries({ queryKey: accountSettingsQueryKey(userId) });
        await queryClient.invalidateQueries({ queryKey: BOOKING_LINK_QUERY_KEY });
        await setPendingNavigateToBookingLink();
        const { completed } = await refetchOnboardingAfterActivation({
          userId,
          maxAttempts: 5,
          delayMs: 600,
        });
        if (!completed) {
          endPostActivationHandoff();
          await clearPendingBookingLinkNavigation();
          Alert.alert(t('onboarding.almostThere'), t('onboarding.linkActiveRefresh'));
        }
      } catch (syncError) {
        endPostActivationHandoff();
        await clearPendingBookingLinkNavigation();
        Alert.alert(
          t('onboarding.almostThere'),
          safeUserFacingMessage(syncError, {
            fallback: t('onboarding.linkActiveCouldNotRefresh'),
          }),
        );
      }
    } catch (e) {
      endPostActivationHandoff();
      Alert.alert(
        t('onboarding.couldNotActivate'),
        safeUserFacingMessage(e, { fallback: t('common.somethingWentWrong') }),
      );
    } finally {
      setActivateSubmitting(false);
    }
  }, [
    session?.access_token,
    userId,
    refetchOnboarding,
    beginPostActivationHandoff,
    endPostActivationHandoff,
    t,
  ]);

  const goBack = () => {
    setStepError('');
    // Do not clamp to `onboardingStep` from the server: after a reload the profile step can be
    // ahead of the screen the user wants to review, and a server floor would trap Back (or move
    // forward). In-progress users may revisit any earlier step; Next still persists each step.
    setStepIndex((i) => Math.max(0, i - 1));
  };

  const onBusinessNameChange = (text) => {
    setBusinessName(text);
    if (stepError) {
      setStepError('');
    }
  };

  const onBusinessTypeChange = (value) => {
    setBusinessType(value);
    setSpecialties((prev) => specialtiesAllowedForBusinessType(value, prev));
    if (stepError) {
      setStepError('');
    }
  };

  const onSpecialtiesChange = (next) => {
    setSpecialties(sanitizeBusinessSpecialties(next));
    if (stepError) {
      setStepError('');
    }
  };

  const nextButtonLoading =
    (stepIndex === 0 && step1Submitting) ||
    ((stepIndex === 1 || stepIndex === 2 || stepIndex === 3) && remoteStepSaving);

  if (showWelcome) {
    return <OnboardingWelcomeView onGetStarted={() => setShowWelcome(false)} />;
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={styles.safe}>
      <View style={styles.stepperHeader}>
        <OnboardingProgressStepper currentIndex={stepIndex} totalSteps={STEP_COUNT} />
      </View>
      <View style={styles.mainBody}>
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          style={styles.scroll}
        >
          {profileLoadError ? (
            <View style={styles.loadErrorBox}>
              <InlineCardError
                message={safeUserFacingMessage(profileLoadError, {
                  fallback: t('onboarding.couldNotLoadStatus'),
                })}
              />
              <Button
                style={styles.loadErrorRetry}
                title={t('common.tryAgain')}
                variant="secondary"
                onPress={() => refetchOnboarding()}
              />
            </View>
          ) : null}

          {stepIndex === 4 ? (
            <View style={styles.headingGroup}>
              <AppText style={[styles.title, styles.goLiveTitle]}>{t('onboarding.goLive')}</AppText>
              <AppText style={styles.subtitle}>
                {t('onboarding.linkGoesLiveNext')}{' '}
                <AppText style={styles.goLiveInlineEmph}>
                  {t('onboarding.shareItGetBooked')}
                </AppText>
              </AppText>
            </View>
          ) : (
            <View style={styles.headingGroup}>
              <AppText style={styles.title}>{t(STEP_TITLE_KEYS[stepIndex])}</AppText>
              {STEP_SUBTITLE_KEYS[stepIndex] ? (
                <AppText style={styles.subtitle}>{t(STEP_SUBTITLE_KEYS[stepIndex])}</AppText>
              ) : null}
            </View>
          )}
          {stepError ? (
            <View style={styles.stepErrorWrap}>
              <InlineCardError message={stepError} />
            </View>
          ) : null}

          {stepIndex === 0 ? (
            <OnboardingBusinessStepCard
              businessName={businessName}
              businessType={businessType}
              specialties={specialties}
              onBusinessNameChange={onBusinessNameChange}
              onBusinessTypeChange={onBusinessTypeChange}
              onSpecialtiesChange={onSpecialtiesChange}
            />
          ) : null}

          {stepIndex === 1 ? (
            <OnboardingServicesStep
              ref={servicesStepRef}
              services={servicesList}
              suggestedName={specialties[0] ? getSpecialtyLabel(specialties[0]) : ''}
              onServicesChange={setServicesList}
            />
          ) : null}

          {stepIndex === 2 ? (
            <WeeklyScheduleSection
              dayEnabledMap={dayEnabledMap}
              dayTimeRanges={dayTimeRanges}
              showTitle={false}
              style={{ marginBottom: 14 }}
              onDayTimeChange={(day, key, val) => {
                setSchedulePreset('custom');
                setDayTimeRanges((prev) => ({
                  ...prev,
                  [day]: { ...prev[day], [key]: val },
                }));
              }}
              onDayToggle={(day, next) => {
                setSchedulePreset('custom');
                setDayEnabledMap((prev) => ({ ...prev, [day]: next }));
              }}
            />
          ) : null}

          {stepIndex === 3 ? (
            <OnboardingSlugStep value={linkSlugDraft} onChangeValue={setLinkSlugDraft} />
          ) : null}

          {stepIndex === 4 ? (
            <OnboardingTrialStep
              activateSubmitting={activateSubmitting}
              activationLink={getBookingLinkDisplay(linkSlugDraft)}
              onActivatePress={() => void onActivateLinkPress()}
            />
          ) : null}
        </ScrollView>
        <View style={styles.actionsBar}>
          {stepIndex === 4 ? (
            <Button fullWidth title={t('common.back')} variant="secondary" onPress={goBack} />
          ) : stepIndex > 0 ? (
            <View style={styles.row}>
              <Button
                fullWidth
                onPress={goBack}
                style={styles.flex}
                title={t('common.back')}
                variant="secondary"
              />
              <Button
                fullWidth
                loading={nextButtonLoading}
                onPress={() => void goNext()}
                style={styles.flex}
                title={t('common.next')}
              />
            </View>
          ) : (
            <Button
              fullWidth
              loading={nextButtonLoading}
              onPress={() => void goNext()}
              title={t('common.next')}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}
