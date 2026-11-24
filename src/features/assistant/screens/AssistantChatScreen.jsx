import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { AppText, AppTextInput } from '../../../components/ui';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { useTheme } from '../../../theme';
import { ASSISTANT_ASK_LABEL, ASSISTANT_CHAT_EMPTY } from '../constants/assistantCopy';

const FIELD_HEIGHT = 48;
const SEND_SIZE = 44;

export function AssistantChatScreen() {
  const { colors } = useTheme();
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState(/** @type {string[]} */ ([]));
  const canSend = draft.trim().length > 0;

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
          paddingBottom: 16,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 16,
        },
        empty: {
          color: colors.textMuted,
          fontSize: 16,
          letterSpacing: -0.2,
          lineHeight: 22,
        },
        thread: {
          gap: 8,
        },
        bubble: {
          alignSelf: 'flex-end',
          backgroundColor: colors.buttonSecondaryBg,
          borderRadius: 16,
          maxWidth: '85%',
          paddingHorizontal: 14,
          paddingVertical: 10,
        },
        bubbleText: {
          color: colors.text,
          fontSize: 16,
          letterSpacing: -0.2,
          lineHeight: 22,
        },
        composer: {
          paddingBottom: 12,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 8,
        },
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          width: '100%',
        },
        field: {
          backgroundColor: colors.inputBg,
          borderColor: colors.inputBorder,
          borderRadius: FIELD_HEIGHT / 2,
          borderWidth: StyleSheet.hairlineWidth,
          flex: 1,
          justifyContent: 'center',
          marginRight: 8,
          minHeight: FIELD_HEIGHT,
          minWidth: 0,
          paddingHorizontal: 18,
        },
        input: {
          color: colors.text,
          fontSize: 16,
          paddingVertical: 12,
        },
        send: {
          alignItems: 'center',
          backgroundColor: canSend ? colors.buttonPrimaryBg : colors.buttonSecondaryBg,
          borderRadius: SEND_SIZE / 2,
          height: SEND_SIZE,
          justifyContent: 'center',
          width: SEND_SIZE,
        },
      }),
    [canSend, colors],
  );

  const send = () => {
    const next = draft.trim();
    if (!next) return;
    setMessages((current) => [...current, next]);
    setDraft('');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={88}
      style={styles.root}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        style={styles.scroll}
      >
        {messages.length === 0 ? (
          <AppText style={styles.empty}>{ASSISTANT_CHAT_EMPTY}</AppText>
        ) : (
          <View style={styles.thread}>
            {messages.map((message, index) => (
              <View key={`${index}-${message}`} style={styles.bubble}>
                <AppText style={styles.bubbleText}>{message}</AppText>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
      <View style={styles.composer}>
        <View style={styles.row}>
          <View style={styles.field}>
            <AppTextInput
              accessibilityLabel="Message"
              placeholder={ASSISTANT_ASK_LABEL}
              placeholderTextColor={colors.placeholder}
              style={styles.input}
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={send}
            />
          </View>
          <Pressable
            accessibilityLabel="Send"
            accessibilityRole="button"
            disabled={!canSend}
            onPress={send}
          >
            <View style={styles.send}>
              <Ionicons
                color={canSend ? colors.buttonPrimaryText : colors.textMuted}
                name="arrow-up"
                size={18}
              />
            </View>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
