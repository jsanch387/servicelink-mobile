import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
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
} from '../../../components/ui';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { ROUTES } from '../../../routes/routes';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { PlanDurationPicker } from '../components/PlanDurationPicker';
import { PlanOptionEditor } from '../components/PlanOptionEditor';
import { PlanSchedulePicker } from '../components/PlanSchedulePicker';
import { createLocalOptionKey } from '../utils/planPriceOptionsDraft';
import { optionSheetBlockReason } from '../utils/planFormDraft';
import { useSubscriptionsAccess } from '../hooks/useSubscriptionsAccess';

/**
 * Name, visit length, and prices for one subscription option.
 * Route params: `{ option, isNew, others, namePlaceholder }`.
 * Done and delete return to the plan form. Nothing is saved to the server.
 */
export function SubscriptionPlanOptionScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { featureEnabled } = useSubscriptionsAccess();
  const source = route.params?.option;
  const isNew = route.params?.isNew !== false;
  const others = Array.isArray(route.params?.others) ? route.params.others : [];
  const namePlaceholder =
    route.params?.namePlaceholder ||
    t('subscriptions.placeholderSedan', { defaultValue: 'Sedan' });

  const [draft, setDraft] = useState(() =>
    source
      ? {
          ...source,
          prices: (source.prices ?? []).map((row) => ({ ...row })),
        }
      : null,
  );
  const [durationSelection, setDurationSelection] = useState(source?.durationHHmm || '01:00');
  const [sheet, setSheet] = useState(
    /** @type {null | 'duration' | { kind: 'schedule', rowKey: string }} */ (null),
  );

  const prices = draft?.prices ?? [];
  const blockReason = draft ? optionSheetBlockReason(draft, others) : null;
  const isSchedule = Boolean(sheet && typeof sheet === 'object');
  const scheduleRow = isSchedule ? (prices.find((row) => row.key === sheet.rowKey) ?? null) : null;
  const canRemoveSchedule = Boolean(scheduleRow) && !scheduleRow.existing && prices.length > 1;
  const canDelete = Boolean(draft) && !isNew && !draft.existing;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          backgroundColor: colors.shell,
          flex: 1,
        },
        content: {
          flexGrow: 1,
          paddingBottom: 24,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 12,
        },
        footer: {
          gap: 8,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 8,
        },
        hint: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 13,
          fontWeight: '500',
          lineHeight: 18,
          textAlign: 'center',
        },
        headerAction: {
          alignItems: 'center',
          height: 44,
          justifyContent: 'center',
          width: 44,
        },
        missing: {
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 20,
        },
      }),
    [colors],
  );

  const finish = (optionResult) => {
    navigation.popTo(ROUTES.SUBSCRIPTION_PLAN_FORM, { optionResult }, { merge: true });
  };

  const commit = () => {
    if (!draft || blockReason) return;
    void Haptics.selectionAsync().catch(() => {});
    finish({
      token: createLocalOptionKey(),
      type: 'save',
      option: draft,
    });
  };

  const confirmDelete = useCallback(() => {
    if (!draft || !canDelete) return;
    const name = String(draft.name ?? '').trim();
    const key = draft.key;
    Alert.alert(
      t('subscriptions.deleteThisOption', { defaultValue: 'Delete this option?' }),
      name
        ? t('subscriptions.optionRemovedNamed', {
            name,
            defaultValue: `${name} will be removed from this subscription.`,
          })
        : t('subscriptions.optionRemoved', {
            defaultValue: 'This option will be removed from this subscription.',
          }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => {
            void Haptics.selectionAsync().catch(() => {});
            navigation.popTo(
              ROUTES.SUBSCRIPTION_PLAN_FORM,
              { optionResult: { token: createLocalOptionKey(), type: 'delete', key } },
              { merge: true },
            );
          },
        },
      ],
    );
  }, [canDelete, draft, navigation, t]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: isNew
        ? t('nav.newOption')
        : t('subscriptions.editOption', { defaultValue: 'Edit option' }),
      headerRight: canDelete
        ? () => (
            <Pressable
              accessibilityLabel={t('subscriptions.deleteOption', {
                defaultValue: 'Delete option',
              })}
              accessibilityRole="button"
              hitSlop={8}
              style={styles.headerAction}
              onPress={confirmDelete}
            >
              <Ionicons color={colors.danger} name="trash-outline" size={22} />
            </Pressable>
          )
        : undefined,
    });
  }, [canDelete, colors.danger, confirmDelete, isNew, navigation, styles.headerAction, t]);

  if (!featureEnabled) return null;

  if (!draft) {
    return (
      <View style={styles.root}>
        <View style={styles.missing}>
          <SurfaceCard padding="md">
            <InlineCardError
              message={t('subscriptions.couldNotOpenOption', {
                defaultValue: 'We could not open this option. Go back and try again.',
              })}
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
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <PlanOptionEditor
            draft={draft}
            namePlaceholder={namePlaceholder}
            onChange={setDraft}
            onPressDuration={() => {
              setDurationSelection(draft.durationHHmm || '01:00');
              setSheet('duration');
            }}
            onPressSchedule={(rowKey) => setSheet({ kind: 'schedule', rowKey })}
          />
        </ScrollView>
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          {blockReason ? <AppText style={styles.hint}>{blockReason}</AppText> : null}
          <Button
            disabled={Boolean(blockReason)}
            fullWidth
            title={t('common.done')}
            variant="surfaceLight"
            onPress={commit}
          />
        </View>
      </KeyboardAvoidingView>

      <BottomSheetModal
        allowBackdropClose
        fitContent
        footer={
          sheet === 'duration' ? (
            <Button
              fullWidth
              title={t('common.done')}
              variant="surfaceLight"
              onPress={() => {
                setDraft((current) =>
                  current ? { ...current, durationHHmm: durationSelection || '01:00' } : current,
                );
                setSheet(null);
              }}
            />
          ) : null
        }
        pageSheet={false}
        showCloseButton
        showHeaderDivider
        stickyFooter={sheet === 'duration'}
        title={
          sheet === 'duration'
            ? t('subscriptions.visitLength', { defaultValue: 'Visit length' })
            : t('subscriptions.schedule', { defaultValue: 'Schedule' })
        }
        visible={sheet != null}
        onRequestClose={() => setSheet(null)}
      >
        {sheet === 'duration' ? (
          <PlanDurationPicker value={durationSelection} onChange={setDurationSelection} />
        ) : null}
        {isSchedule && scheduleRow ? (
          <PlanSchedulePicker
            canRemove={canRemoveSchedule}
            selectedKey={scheduleRow.cadenceKey}
            takenKeys={prices
              .filter((row) => row.key !== scheduleRow.key)
              .map((row) => row.cadenceKey)}
            onRemove={() => {
              setDraft((current) => {
                if (!current) return current;
                const next = (current.prices ?? []).filter((row) => row.key !== scheduleRow.key);
                if (next.length === (current.prices ?? []).length) return current;
                return { ...current, prices: next };
              });
              setSheet(null);
            }}
            onSelect={(cadenceKey) => {
              setDraft((current) =>
                current
                  ? {
                      ...current,
                      prices: (current.prices ?? []).map((row) =>
                        row.key === scheduleRow.key ? { ...row, cadenceKey } : row,
                      ),
                    }
                  : current,
              );
              setSheet(null);
            }}
          />
        ) : null}
      </BottomSheetModal>
    </View>
  );
}
