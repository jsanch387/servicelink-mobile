import { useNavigation, useRoute } from '@react-navigation/native';
import { useLayoutEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { AppText, AppTextInput, Button, SurfaceCard, useToast } from '../../../components/ui';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { useTheme } from '../../../theme';
import { AssistantRecipientRow } from '../components/AssistantRecipientRow';
import { assistantSendLabel, getAssistantActionDraft } from '../constants/assistantActionDrafts';

export function AssistantActionScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const toast = useToast();
  const draft = getAssistantActionDraft(route.params?.actionId);
  const [message, setMessage] = useState(draft?.message ?? '');
  const [selectedIds, setSelectedIds] = useState(
    () => new Set(draft?.recipients.map((person) => person.id) ?? []),
  );

  const selectedCount = selectedIds.size;

  useLayoutEffect(() => {
    navigation.setOptions({ title: draft?.title ?? 'Assistant' });
  }, [draft?.title, navigation]);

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
        messageInput: {
          color: colors.text,
          fontSize: 16,
          letterSpacing: -0.2,
          lineHeight: 22,
          minHeight: 88,
          padding: 0,
          textAlignVertical: 'top',
        },
        peopleCard: {
          borderRadius: 16,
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
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const send = () => {
    if (!draft || selectedCount === 0 || message.trim().length === 0) return;
    const texts = selectedCount === 1 ? '1 text' : `${selectedCount} texts`;
    toast.success(`Sent ${texts}.`);
    navigation.goBack();
  };

  if (!draft) {
    return (
      <View style={styles.root}>
        <AppText style={styles.missing}>This action is no longer available.</AppText>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={88}
      style={styles.root}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        <AppText style={styles.sectionLabel}>Message</AppText>
        <SurfaceCard style={styles.messageCard}>
          <AppTextInput
            accessibilityLabel="Message"
            multiline
            placeholder="Write a message"
            placeholderTextColor={colors.placeholder}
            style={styles.messageInput}
            value={message}
            onChangeText={setMessage}
          />
        </SurfaceCard>
        <AppText style={[styles.sectionLabel, styles.peopleLabel]}>Sending to</AppText>
        <SurfaceCard padding="none" style={styles.peopleCard}>
          {draft.recipients.map((person, index) => (
            <AssistantRecipientRow
              key={person.id}
              name={person.name}
              selected={selectedIds.has(person.id)}
              showDivider={index < draft.recipients.length - 1}
              onPress={() => togglePerson(person.id)}
            />
          ))}
        </SurfaceCard>
      </ScrollView>
      <View style={styles.footer}>
        <Button
          disabled={selectedCount === 0 || message.trim().length === 0}
          fullWidth
          title={assistantSendLabel(selectedCount)}
          onPress={send}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
