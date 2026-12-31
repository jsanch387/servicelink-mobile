import { useNavigation, useRoute } from '@react-navigation/native';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText, Button, InlineCardError, SurfaceCard, useToast } from '../../../components/ui';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { useTheme } from '../../../theme';
import { getSession } from '../../auth';
import { showWebAccountFeatureAlert, useSubscription } from '../../subscription';
import { sendAssistantTexts } from '../api/sendAssistantTexts';
import { AssistantFixedMessage } from '../components/AssistantFixedMessage';
import { AssistantPrepareSkeleton } from '../components/AssistantPrepareSkeleton';
import { AssistantRecipientRow } from '../components/AssistantRecipientRow';
import { AssistantTextUsage } from '../components/AssistantTextUsage';
import { getAssistantCopy, getAssistantPrepareCopy } from '../constants/assistantCopy';
import { useAssistantToday } from '../hooks/useAssistantToday';
import { assistantSendLabel, peopleForAssistantSubject } from '../utils/assistantPrepare';
import {
  assistantSelectionCapMessage,
  assistantSendCap,
  assistantSendResultMessage,
  defaultAssistantSelection,
  toAssistantSendItems,
} from '../utils/assistantSend';

export function AssistantActionScreen() {
  const { colors } = useTheme();
  useTranslation();
  const strings = getAssistantCopy();
  const navigation = useNavigation();
  const route = useRoute();
  const toast = useToast();
  const subject = route.params?.subject;
  const copy = getAssistantPrepareCopy()[subject] ?? null;
  const { hasProAccess, isOwnerProfileLoaded } = useSubscription();
  const {
    reviews,
    checkIns,
    isPending,
    errorMessage,
    usage: loadedUsage,
    refetch,
  } = useAssistantToday();
  const [usageNow, setUsageNow] = useState(null);
  const usage = usageNow ?? loadedUsage;

  useEffect(() => {
    setUsageNow(null);
  }, [loadedUsage]);
  const people = useMemo(
    () => peopleForAssistantSubject({ reviews, checkIns }, subject),
    [checkIns, reviews, subject],
  );
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [sending, setSending] = useState(false);
  const peopleRef = useRef(people);
  const usageRef = useRef(usage);
  peopleRef.current = people;
  usageRef.current = usage;
  const peopleKey = people.map((person) => person.id).join('\n');
  const cap = assistantSendCap(usage);

  useEffect(() => {
    setSelectedIds(new Set(defaultAssistantSelection(peopleRef.current, usageRef.current)));
  }, [peopleKey, usage?.remaining]);

  const selected = people.filter((person) => selectedIds?.has(person.id));
  const selectedCount = selected.length;

  useLayoutEffect(() => {
    navigation.setOptions({ title: copy?.title ?? strings.navTitle });
  }, [copy?.title, navigation, strings.navTitle]);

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
          paddingBottom: 24,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 8,
        },
        subtitle: {
          color: colors.textMuted,
          fontSize: 15,
          letterSpacing: -0.2,
          lineHeight: 20,
          marginBottom: 20,
        },
        sectionLabel: {
          color: colors.textSecondary,
          fontSize: 15,
          fontWeight: '600',
          letterSpacing: -0.2,
          marginBottom: 8,
        },
        peopleLabel: {
          marginTop: 24,
        },
        messageCard: {
          borderRadius: 16,
        },
        peopleCard: {
          borderRadius: 16,
        },
        empty: {
          color: colors.textMuted,
          fontSize: 16,
          letterSpacing: -0.2,
          lineHeight: 22,
          paddingVertical: 8,
        },
        error: {
          marginBottom: 16,
        },
        footer: {
          paddingBottom: 12,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 8,
        },
        usage: {
          alignSelf: 'center',
          marginTop: 14,
        },
        missing: {
          color: colors.textMuted,
          fontSize: 16,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 24,
        },
      }),
    [colors],
  );

  const togglePerson = (id) => {
    if (sending) return;
    const current = selectedIds;
    if (current.has(id)) {
      const next = new Set(current);
      next.delete(id);
      setSelectedIds(next);
      return;
    }
    if (current.size >= cap) {
      toast.info(assistantSelectionCapMessage(cap, usage));
      return;
    }
    const next = new Set(current);
    next.add(id);
    setSelectedIds(next);
  };

  const send = async () => {
    if (sending || selectedCount === 0 || cap === 0) return;
    if (isOwnerProfileLoaded && !hasProAccess) {
      showWebAccountFeatureAlert({
        title: strings.sendProTitle,
        message: strings.sendProMessage,
      });
      return;
    }
    const items = toAssistantSendItems({ people: selected, subject });
    if (items.length === 0) {
      toast.error(strings.messageMissing);
      return;
    }
    setSending(true);
    try {
      const { data } = await getSession();
      const result = await sendAssistantTexts({
        accessToken: data?.session?.access_token,
        items,
      });
      if (!result.ok) {
        if (result.usage) setUsageNow(result.usage);
        if (result.proRequired) {
          showWebAccountFeatureAlert({
            title: strings.sendProTitle,
            message: strings.sendProMessage,
          });
          return;
        }
        if (result.limitReached) toast.info(result.userMessage);
        else toast.error(result.userMessage);
        return;
      }
      const named = result.results.map((row) => ({
        ...row,
        name: selected.find((person) => person.customerId === row.customerId)?.name ?? '',
      }));
      const text = assistantSendResultMessage({
        results: named,
        backlogLeft: people.length > selected.length,
      });
      const failed = named.some((row) => row.ok === false);
      if (named.length > 0 && named.every((row) => row.ok === false)) toast.error(text);
      else if (failed) toast.info(text);
      else toast.success(text);
      await refetch?.();
    } finally {
      setSending(false);
    }
  };

  const previewBody =
    selected.find((person) => String(person.body ?? '').trim())?.body ??
    people.find((person) => String(person.body ?? '').trim())?.body ??
    '';

  if (!copy) {
    return (
      <View style={styles.root}>
        <AppText style={styles.missing}>{strings.actionUnavailable}</AppText>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        {copy.subtitle ? <AppText style={styles.subtitle}>{copy.subtitle}</AppText> : null}
        {isPending && people.length === 0 ? (
          <AssistantPrepareSkeleton />
        ) : (
          <>
            {errorMessage ? (
              <View style={styles.error}>
                <InlineCardError message={errorMessage} />
              </View>
            ) : null}
            {previewBody ? (
              <>
                <AppText style={styles.sectionLabel}>{strings.message}</AppText>
                <SurfaceCard style={styles.messageCard}>
                  <AssistantFixedMessage message={previewBody} />
                </SurfaceCard>
              </>
            ) : null}
            <AppText style={[styles.sectionLabel, styles.peopleLabel]}>{strings.sendingTo}</AppText>
            {people.length === 0 ? (
              <AppText style={styles.empty}>{strings.noCustomersToMessage}</AppText>
            ) : (
              <SurfaceCard padding="none" style={styles.peopleCard}>
                {people.map((person, index) => (
                  <AssistantRecipientRow
                    key={person.id}
                    name={person.name}
                    disabled={sending}
                    selected={selectedIds.has(person.id)}
                    showDivider={index < people.length - 1}
                    visitDate={person.visitDate}
                    onPress={() => togglePerson(person.id)}
                  />
                ))}
              </SurfaceCard>
            )}
            <AssistantTextUsage style={styles.usage} usage={usage} variant="ring" />
          </>
        )}
      </ScrollView>
      <View style={styles.footer}>
        <Button
          disabled={selectedCount === 0 || cap === 0}
          fullWidth
          loading={sending}
          title={assistantSendLabel(selectedCount)}
          onPress={send}
        />
      </View>
    </View>
  );
}
