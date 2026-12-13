import { useCallback, useEffect, useRef, useState } from 'react';
import { getSession } from '../../auth';
import { ASSISTANT_CHAT_PRO_MESSAGE, ASSISTANT_CHAT_PRO_TITLE } from '../constants/assistantCopy';
import { showWebAccountFeatureAlert, useSubscription } from '../../subscription';
import { AssistantChatError, streamAssistantChat } from '../utils/assistantChatStream';

function nextId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Ephemeral Ask thread. Each send posts the whole thread and streams the reply.
 */
export function useAssistantChat() {
  const { hasProAccess, isOwnerProfileLoaded } = useSubscription();
  const [messages, setMessages] = useState(
    /** @type {Array<{ id: string; role: 'user' | 'assistant'; text: string }>} */ ([]),
  );
  const [startedAt, setStartedAt] = useState(/** @type {Date | null} */ (null));
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [limitReached, setLimitReached] = useState(false);
  const messagesRef = useRef(messages);
  const abortRef = useRef(/** @type {AbortController | null} */ (null));
  messagesRef.current = messages;

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = useCallback(
    /**
     * @param {string} raw
     * @param {{ onAccepted?: () => void }} [options]
     * `onAccepted` runs once the message is on the thread, before the reply request finishes.
     */
    async (raw, options) => {
      const text = String(raw ?? '').trim();
      if (!text || busy || limitReached) return false;
      if (isOwnerProfileLoaded && !hasProAccess) {
        showWebAccountFeatureAlert({
          title: ASSISTANT_CHAT_PRO_TITLE,
          message: ASSISTANT_CHAT_PRO_MESSAGE,
        });
        return false;
      }

      const userMessage = { id: nextId('usr'), role: /** @type {'user'} */ ('user'), text };
      const assistantId = nextId('ast');
      const history = [...messagesRef.current, userMessage];
      messagesRef.current = history;
      setMessages(history);
      setStartedAt((current) => current ?? new Date());
      setErrorMessage('');
      setBusy(true);
      options?.onAccepted?.();

      const controller = new AbortController();
      abortRef.current?.abort();
      abortRef.current = controller;

      try {
        const { data } = await getSession();
        const reply = await streamAssistantChat({
          accessToken: data?.session?.access_token,
          messages: history,
          signal: controller.signal,
          onText: (next) => {
            setMessages((current) => upsertAssistant(current, assistantId, next));
          },
        });
        if (!String(reply ?? '').trim()) {
          setErrorMessage('No answer came back. Try again.');
        }
        return true;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return false;
        const chatError = err instanceof AssistantChatError ? err : null;
        if (chatError?.proRequired) {
          showWebAccountFeatureAlert({
            title: ASSISTANT_CHAT_PRO_TITLE,
            message: ASSISTANT_CHAT_PRO_MESSAGE,
          });
        }
        if (chatError?.disableSend) setLimitReached(true);
        setErrorMessage(chatError?.userMessage || 'Something went wrong. Try again.');
        return true;
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        setBusy(false);
      }
    },
    [busy, hasProAccess, isOwnerProfileLoaded, limitReached],
  );

  return { messages, startedAt, busy, errorMessage, limitReached, send };
}

/**
 * @param {Array<{ id: string; role: string; text: string }>} current
 * @param {string} id
 * @param {string} text
 */
function upsertAssistant(current, id, text) {
  const next = { id, role: /** @type {'assistant'} */ ('assistant'), text };
  const index = current.findIndex((message) => message.id === id);
  if (index === -1) return [...current, next];
  const copy = current.slice();
  copy[index] = next;
  return copy;
}
