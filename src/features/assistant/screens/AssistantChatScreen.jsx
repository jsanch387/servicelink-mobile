import { Ionicons } from '@expo/vector-icons';
import { useHeaderHeight } from '@react-navigation/elements';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, AppTextInput } from '../../../components/ui';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { useTheme } from '../../../theme';
import {
  ASSISTANT_ASK_LABEL,
  ASSISTANT_CHAT_PROMPTS,
  ASSISTANT_CHAT_SUBTITLE,
  ASSISTANT_CHAT_SUGGESTIONS,
  ASSISTANT_CHAT_TITLE,
} from '../constants/assistantCopy';

const FIELD_MIN_HEIGHT = 56;
const SEND_SIZE = 32;
const LINE_HEIGHT = 22;
const INPUT_MAX_HEIGHT = LINE_HEIGHT * 5;
const INPUT_FIT = 4;

export function AssistantChatScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const inputRef = useRef(null);
  const [draft, setDraft] = useState('');
  const [contentHeight, setContentHeight] = useState(LINE_HEIGHT);
  const [inputWidth, setInputWidth] = useState(0);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [messages, setMessages] = useState(/** @type {string[]} */ ([]));
  const canSend = draft.trim().length > 0;
  const typing = draft.length > 0;
  const measuredHeight = Math.max(contentHeight, LINE_HEIGHT);
  const grown = typing && measuredHeight > LINE_HEIGHT + 4;
  const inputBoxHeight = Math.min(measuredHeight + (typing ? INPUT_FIT : 0), INPUT_MAX_HEIGHT);
  const measureValue = draft.length === 0 ? ' ' : draft.endsWith('\n') ? `${draft} ` : draft;

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvent, () => setKeyboardOpen(true));
    const hide = Keyboard.addListener(hideEvent, () => setKeyboardOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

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
          paddingTop: 8,
        },
        title: {
          color: colors.text,
          fontSize: 28,
          fontWeight: '700',
          letterSpacing: -0.4,
        },
        subtitle: {
          color: colors.textMuted,
          fontSize: 16,
          letterSpacing: -0.2,
          lineHeight: 22,
          marginTop: 6,
        },
        suggestionsLabel: {
          color: colors.textMuted,
          fontSize: 15,
          letterSpacing: -0.2,
          marginBottom: 12,
          marginTop: 28,
        },
        prompts: {
          gap: 10,
        },
        prompt: {
          borderColor: colors.border,
          borderRadius: 16,
          borderWidth: 1,
          justifyContent: 'center',
          minHeight: 48,
          paddingHorizontal: 16,
          paddingVertical: 12,
          width: '100%',
        },
        promptPressed: {
          backgroundColor: colors.buttonGhostPressed,
        },
        promptText: {
          color: colors.text,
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
          paddingBottom: keyboardOpen ? 8 : Math.max(insets.bottom, 12),
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 8,
        },
        field: {
          alignItems: typing ? 'stretch' : 'center',
          backgroundColor: colors.inputBg,
          borderRadius: typing ? 20 : FIELD_MIN_HEIGHT / 2,
          flexDirection: typing ? 'column' : 'row',
          minHeight: FIELD_MIN_HEIGHT,
          paddingBottom: typing ? 8 : 0,
          paddingLeft: 16,
          paddingRight: typing ? 8 : 10,
          paddingTop: typing ? 10 : 0,
          width: '100%',
        },
        inputCol: {
          flexGrow: typing ? 0 : 1,
          flexShrink: 1,
          justifyContent: 'center',
          minWidth: 0,
          width: typing ? '100%' : undefined,
        },
        sendRow: {
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'flex-end',
          marginTop: typing ? 8 : 0,
          width: typing ? '100%' : undefined,
        },
        measure: {
          fontSize: 16,
          left: 0,
          lineHeight: LINE_HEIGHT,
          opacity: 0,
          position: 'absolute',
          top: 0,
        },
        input: {
          color: colors.text,
          fontSize: 16,
          height: inputBoxHeight,
          lineHeight: LINE_HEIGHT,
          paddingBottom: 0,
          paddingTop: 0,
        },
        send: {
          alignItems: 'center',
          backgroundColor: canSend ? colors.buttonPrimaryBg : 'transparent',
          borderColor: canSend ? 'transparent' : colors.borderStrong,
          borderRadius: SEND_SIZE / 2,
          borderWidth: canSend ? 0 : 1,
          height: SEND_SIZE,
          justifyContent: 'center',
          width: SEND_SIZE,
        },
      }),
    [canSend, colors, inputBoxHeight, insets.bottom, keyboardOpen, typing],
  );

  const send = () => {
    const next = draft.trim();
    if (!next) return;
    setMessages((current) => [...current, next]);
    setDraft('');
    setContentHeight(LINE_HEIGHT);
  };

  const onChangeText = (text) => {
    setDraft(text);
    if (!text) setContentHeight(LINE_HEIGHT);
  };

  const fillSuggestion = (prompt) => {
    setDraft(prompt);
    inputRef.current?.focus();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={headerHeight}
      style={styles.root}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        style={styles.scroll}
      >
        {messages.length === 0 ? (
          <View>
            <AppText style={styles.title}>{ASSISTANT_CHAT_TITLE}</AppText>
            <AppText style={styles.subtitle}>{ASSISTANT_CHAT_SUBTITLE}</AppText>
            <AppText style={styles.suggestionsLabel}>{ASSISTANT_CHAT_SUGGESTIONS}</AppText>
            <View style={styles.prompts}>
              {ASSISTANT_CHAT_PROMPTS.map((prompt) => (
                <Pressable
                  key={prompt}
                  accessibilityLabel={prompt}
                  accessibilityRole="button"
                  onPress={() => fillSuggestion(prompt)}
                >
                  {({ pressed }) => (
                    <View style={[styles.prompt, pressed && styles.promptPressed]}>
                      <AppText style={styles.promptText}>{prompt}</AppText>
                    </View>
                  )}
                </Pressable>
              ))}
            </View>
          </View>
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
        {inputWidth > 0 ? (
          <AppText
            accessible={false}
            collapsable={false}
            importantForAccessibility="no"
            pointerEvents="none"
            style={[styles.measure, { width: inputWidth }]}
            onLayout={(event) => {
              const next = event.nativeEvent.layout.height;
              setContentHeight((current) => (Math.abs(current - next) < 1 ? current : next));
            }}
          >
            {measureValue}
          </AppText>
        ) : null}
        <View style={styles.field}>
          <View
            style={styles.inputCol}
            onLayout={(event) => {
              const next = event.nativeEvent.layout.width;
              setInputWidth((current) => (Math.abs(current - next) < 1 ? current : next));
            }}
          >
            <AppTextInput
              ref={inputRef}
              accessibilityLabel="Message"
              multiline
              placeholder={ASSISTANT_ASK_LABEL}
              placeholderTextColor={colors.placeholder}
              scrollEnabled={measuredHeight > INPUT_MAX_HEIGHT}
              style={styles.input}
              textAlignVertical={grown ? 'top' : 'center'}
              value={draft}
              onChangeText={onChangeText}
            />
          </View>
          <View style={styles.sendRow}>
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
                  size={16}
                />
              </View>
            </Pressable>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
