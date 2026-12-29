import { Ionicons } from '@expo/vector-icons';
import { useHeaderHeight } from '@react-navigation/elements';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dimensions,
  Keyboard,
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
  GlassSurface,
  InlineCardError,
  useToast,
} from '../../../components/ui';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { appDateLocale } from '../../../i18n';
import { useTheme } from '../../../theme';
import { fireLightImpactHaptic } from '../../../utils/feedbackHaptics';
import { AssistantReplyText } from '../components/AssistantReplyText';
import { AssistantTextUsage } from '../components/AssistantTextUsage';
import { AssistantThinkingRow } from '../components/AssistantThinkingRow';
import { AssistantUserBubble } from '../components/AssistantUserBubble';
import { getAssistantCopy } from '../constants/assistantCopy';
import { useAssistantChat } from '../hooks/useAssistantChat';
import { useAssistantChatUsage } from '../hooks/useAssistantChatUsage';

const FIELD_MIN_HEIGHT = 56;
const SEND_SIZE = 32;
const LINE_HEIGHT = 22;
const INPUT_MAX_HEIGHT = LINE_HEIGHT * 5;
const INPUT_FIT = 4;
/** Android keyboard frames run a little short of the real overlap. */
const ANDROID_KEYBOARD_CLEARANCE = 24;

export function AssistantChatScreen() {
  const { i18n } = useTranslation();
  const copy = getAssistantCopy();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const toast = useToast();
  const inputRef = useRef(null);
  const sendLock = useRef(false);
  const toldLimit = useRef(false);
  const [draft, setDraft] = useState('');
  const [contentHeight, setContentHeight] = useState(LINE_HEIGHT);
  const [inputWidth, setInputWidth] = useState(0);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [composerHeight, setComposerHeight] = useState(0);
  const [inputFocused, setInputFocused] = useState(false);
  const scrollRef = useRef(null);
  const { messages, startedAt, busy, errorMessage, limitReached, send } = useAssistantChat();
  const { chat, refetch: refetchUsage, spendQuestion } = useAssistantChatUsage();
  const questionsLeft = Number(chat?.remaining);
  const atQuestionLimit = limitReached || (Number.isFinite(questionsLeft) && questionsLeft <= 0);
  const canSend = draft.trim().length > 0 && !busy && !atQuestionLimit;
  const thinking =
    busy &&
    (messages.length === 0 ||
      messages[messages.length - 1]?.role !== 'assistant' ||
      !messages[messages.length - 1]?.text);
  const typing = draft.length > 0;
  const measuredHeight = Math.max(contentHeight, LINE_HEIGHT);
  const grown = typing && measuredHeight > LINE_HEIGHT + 4;
  const inputBoxHeight = Math.min(measuredHeight + (typing ? INPUT_FIT : 0), INPUT_MAX_HEIGHT);
  const measureValue = draft.length === 0 ? ' ' : draft.endsWith('\n') ? `${draft} ` : draft;

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvent, (event) => {
      setKeyboardOpen(true);
      if (Platform.OS !== 'android') return;
      const screenY = event?.endCoordinates?.screenY;
      const reportedHeight = event?.endCoordinates?.height ?? 0;
      const windowHeight = Dimensions.get('window').height;
      const screenHeight = Dimensions.get('screen').height;
      const fromWindow = typeof screenY === 'number' ? windowHeight - screenY : 0;
      const fromScreen = typeof screenY === 'number' ? screenHeight - screenY : 0;
      setKeyboardHeight(
        Math.max(0, fromWindow, fromScreen, reportedHeight) + ANDROID_KEYBOARD_CLEARANCE,
      );
    });
    const hide = Keyboard.addListener(hideEvent, () => {
      setKeyboardOpen(false);
      setKeyboardHeight(0);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages, thinking, errorMessage]);

  useEffect(() => {
    if (!limitReached || toldLimit.current) return;
    toldLimit.current = true;
    toast.info(copy.chatLimitMessage);
  }, [copy.chatLimitMessage, limitReached, toast]);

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
          paddingBottom: composerHeight + keyboardHeight + 16,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 20,
        },
        title: {
          color: colors.text,
          fontSize: 24,
          fontWeight: '700',
          letterSpacing: -0.4,
        },
        subtitle: {
          color: colors.textMuted,
          fontSize: 15,
          letterSpacing: -0.2,
          lineHeight: 21,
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
        promptInactive: {
          opacity: 0.4,
        },
        promptText: {
          color: colors.text,
          fontSize: 16,
          letterSpacing: -0.2,
          lineHeight: 22,
        },
        thread: {
          gap: 16,
        },
        stamp: {
          color: colors.textMuted,
          fontSize: 13,
          letterSpacing: -0.1,
          marginBottom: 16,
          marginTop: 12,
          textAlign: 'center',
        },
        error: {
          marginTop: 16,
        },
        composer: {
          bottom: keyboardHeight,
          left: 0,
          paddingBottom: keyboardOpen ? 8 : Math.max(insets.bottom, 12),
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 8,
          position: 'absolute',
          right: 0,
        },
        askUsage: {
          alignSelf: 'flex-start',
          marginBottom: 10,
        },
        field: {
          alignItems: typing ? 'stretch' : 'center',
          opacity: atQuestionLimit ? 0.45 : 1,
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
    [
      atQuestionLimit,
      canSend,
      colors,
      composerHeight,
      inputBoxHeight,
      insets.bottom,
      keyboardHeight,
      keyboardOpen,
      typing,
    ],
  );

  const ask = (raw) => {
    const next = String(raw ?? '').trim();
    if (!next || busy || atQuestionLimit || sendLock.current) return;
    sendLock.current = true;
    const fromComposer = next === draft.trim();
    let accepted = false;
    void send(next, {
      onAccepted: () => {
        accepted = true;
        if (fromComposer) {
          setDraft('');
          setContentHeight(LINE_HEIGHT);
          inputRef.current?.clear?.();
        }
        spendQuestion();
      },
    })
      .then((started) => {
        if (accepted || started) void refetchUsage();
      })
      .catch(() => {
        if (accepted) void refetchUsage();
      })
      .finally(() => {
        sendLock.current = false;
      });
  };

  const onChangeText = (text) => {
    setDraft(text);
    if (!text) setContentHeight(LINE_HEIGHT);
  };

  const stamp = startedAt
    ? `${copy.today} ${startedAt.toLocaleTimeString(appDateLocale(i18n.language), {
        hour: 'numeric',
        minute: '2-digit',
      })}`
    : '';

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={headerHeight}
      style={styles.root}
    >
      <View style={styles.scroll}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          style={styles.scroll}
        >
          {messages.length === 0 ? (
            <View>
              <AppText style={styles.title}>{copy.chatTitle}</AppText>
              <AppText style={styles.subtitle}>{copy.chatSubtitle}</AppText>
              <AppText style={styles.suggestionsLabel}>{copy.chatSuggestions}</AppText>
              <View style={styles.prompts}>
                {copy.chatPrompts.map((prompt) => (
                  <Pressable
                    key={prompt}
                    accessibilityLabel={prompt}
                    accessibilityRole="button"
                    disabled={busy || atQuestionLimit}
                    onPress={() => ask(prompt)}
                  >
                    {({ pressed }) => (
                      <View
                        style={[
                          styles.prompt,
                          atQuestionLimit && styles.promptInactive,
                          pressed && styles.promptPressed,
                        ]}
                      >
                        <AppText style={styles.promptText}>{prompt}</AppText>
                      </View>
                    )}
                  </Pressable>
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.thread}>
              {stamp ? <AppText style={styles.stamp}>{stamp}</AppText> : null}
              {messages.map((message) =>
                message.role === 'user' ? (
                  <AssistantUserBubble key={message.id} text={message.text} />
                ) : (
                  <AssistantReplyText key={message.id} text={message.text} />
                ),
              )}
              {thinking ? <AssistantThinkingRow /> : null}
              {errorMessage && !limitReached ? (
                <View style={styles.error}>
                  <InlineCardError message={errorMessage} />
                </View>
              ) : null}
            </View>
          )}
        </ScrollView>
        <View
          style={styles.composer}
          onLayout={(event) => {
            const next = event.nativeEvent.layout.height;
            setComposerHeight((current) => (Math.abs(current - next) < 1 ? current : next));
          }}
        >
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
          {inputFocused && !atQuestionLimit ? null : (
            <AssistantTextUsage
              style={styles.askUsage}
              unit="question"
              usage={chat}
              variant="ring"
            />
          )}
          <GlassSurface glassEffectStyle="regular" style={styles.field}>
            <View
              style={styles.inputCol}
              onLayout={(event) => {
                const next = event.nativeEvent.layout.width;
                setInputWidth((current) => (Math.abs(current - next) < 1 ? current : next));
              }}
            >
              <AppTextInput
                ref={inputRef}
                accessibilityLabel={copy.message}
                editable={!busy && !atQuestionLimit}
                pointerEvents={atQuestionLimit ? 'none' : 'auto'}
                multiline
                placeholder={copy.askLabel}
                placeholderTextColor={colors.placeholder}
                scrollEnabled={measuredHeight > INPUT_MAX_HEIGHT}
                style={styles.input}
                textAlignVertical={grown ? 'top' : 'center'}
                value={draft}
                onBlur={() => setInputFocused(false)}
                onChangeText={onChangeText}
                onFocus={() => setInputFocused(true)}
              />
            </View>
            <View style={styles.sendRow}>
              <Pressable
                accessibilityLabel={copy.send}
                accessibilityRole="button"
                disabled={!canSend}
                onPress={() => {
                  fireLightImpactHaptic();
                  ask(draft);
                }}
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
          </GlassSurface>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
