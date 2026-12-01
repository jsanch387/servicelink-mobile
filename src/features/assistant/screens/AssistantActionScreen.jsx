import { useNavigation, useRoute } from '@react-navigation/native';
import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText, Button, InlineCardError, SurfaceCard, useToast } from '../../../components/ui';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { useTheme } from '../../../theme';
import { AssistantFixedMessage } from '../components/AssistantFixedMessage';
import { AssistantPrepareSkeleton } from '../components/AssistantPrepareSkeleton';
import { AssistantRecipientRow } from '../components/AssistantRecipientRow';
import { useAssistantMessage } from '../hooks/useAssistantMessage';
import { useAssistantToday } from '../hooks/useAssistantToday';
import {
  ASSISTANT_PREPARE_COPY,
  assistantSendLabel,
  peopleForAssistantSubject,
} from '../utils/assistantPrepare';

export function AssistantActionScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const toast = useToast();
  const subject = route.params?.subject;
  const copy = ASSISTANT_PREPARE_COPY[subject] ?? null;
  const message = useAssistantMessage(subject);
  const { reviews, checkIns, isPending, errorMessage } = useAssistantToday();
  const people = useMemo(
    () => peopleForAssistantSubject({ reviews, checkIns }, subject),
    [checkIns, reviews, subject],
  );
  const [selectedIds, setSelectedIds] = useState(/** @type {Set<string> | null} */ (null));

  useEffect(() => {
    if (selectedIds != null || people.length === 0) return;
    setSelectedIds(new Set(people.map((person) => person.id)));
  }, [people, selectedIds]);

  const selected = people.filter((person) => selectedIds?.has(person.id));
  const selectedCount = selected.length;

  useLayoutEffect(() => {
    navigation.setOptions({ title: copy?.title ?? 'Assistant' });
  }, [copy?.title, navigation]);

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
    setSelectedIds((current) => {
      const next = new Set(current ?? []);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const send = () => {
    if (selectedCount === 0) return;
    // TODO: POST /api/assistant/send { items: selected.map(({ customerId, bookingId, subject }) => ({ customerId, bookingId, subject, body: message })) }
    toast.info('Sending texts is coming soon.');
  };

  if (!copy) {
    return (
      <View style={styles.root}>
        <AppText style={styles.missing}>This action is no longer available.</AppText>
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
            <AppText style={styles.sectionLabel}>Message</AppText>
            <SurfaceCard style={styles.messageCard}>
              <AssistantFixedMessage message={message} />
            </SurfaceCard>
            <AppText style={[styles.sectionLabel, styles.peopleLabel]}>Sending to</AppText>
            {people.length === 0 ? (
              <AppText style={styles.empty}>No customers to message.</AppText>
            ) : (
              <SurfaceCard padding="none" style={styles.peopleCard}>
                {people.map((person, index) => (
                  <AssistantRecipientRow
                    key={person.id}
                    name={person.name}
                    selected={selectedIds?.has(person.id) ?? false}
                    showDivider={index < people.length - 1}
                    visitDate={person.visitDate}
                    onPress={() => togglePerson(person.id)}
                  />
                ))}
              </SurfaceCard>
            )}
          </>
        )}
      </ScrollView>
      <View style={styles.footer}>
        <Button
          disabled={selectedCount === 0}
          fullWidth
          title={assistantSendLabel(selectedCount)}
          onPress={send}
        />
      </View>
    </View>
  );
}
