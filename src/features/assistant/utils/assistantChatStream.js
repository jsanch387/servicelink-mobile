import { productionWebApiHttpsGuard } from '../../../lib/productionWebApiHttpsGuard';
import { resolveStripeMobileCheckoutOrigin } from '../../../lib/stripeMobileCheckoutOrigin';
import { ASSISTANT_API_ROUTES } from '../constants/assistantApiRoutes';
import { getAssistantCopy } from '../constants/assistantCopy';
import { mapAssistantChatError } from './mapAssistantChatError';

const MAX_UI_MESSAGES = 40;

export class AssistantChatError extends Error {
  /**
   * @param {string} userMessage
   * @param {{ code?: string; httpStatus?: number; proRequired?: boolean; disableSend?: boolean }} [extra]
   */
  constructor(userMessage, extra = {}) {
    const fallback = getAssistantCopy().genericError;
    super(userMessage || fallback);
    this.name = 'AssistantChatError';
    this.userMessage = userMessage || fallback;
    this.code = extra.code || '';
    this.httpStatus = extra.httpStatus ?? 0;
    this.proRequired = Boolean(extra.proRequired);
    this.disableSend = Boolean(extra.disableSend);
  }
}

/**
 * @param {Array<{ id: string; role: string; text: string }>} messages
 */
export function toAssistantUiMessages(messages) {
  return messages.slice(-MAX_UI_MESSAGES).map((message) => ({
    id: message.id,
    role: message.role,
    parts: [{ type: 'text', text: message.text }],
  }));
}

/**
 * One line of the AI SDK UI message stream. Returns text to append, or an error to surface.
 * @param {string} line
 * @returns {{ delta: string; errorText: string }}
 */
export function readAssistantStreamLine(line) {
  const trimmed = String(line ?? '').trim();
  if (!trimmed || trimmed.startsWith(':')) return { delta: '', errorText: '' };
  const data = trimmed.startsWith('data:') ? trimmed.slice(5).trim() : trimmed;
  if (!data || data === '[DONE]') return { delta: '', errorText: '' };

  if (data.startsWith('0:')) {
    try {
      const parsed = JSON.parse(data.slice(2));
      return { delta: typeof parsed === 'string' ? parsed : '', errorText: '' };
    } catch {
      return { delta: '', errorText: '' };
    }
  }

  try {
    const json = JSON.parse(data);
    if (!json || typeof json !== 'object') return { delta: '', errorText: '' };
    if (json.type === 'error') {
      const errorText =
        typeof json.errorText === 'string' ? json.errorText : getAssistantCopy().genericError;
      return { delta: '', errorText };
    }
    if (json.type === 'text-delta') {
      const delta =
        typeof json.delta === 'string'
          ? json.delta
          : typeof json.textDelta === 'string'
            ? json.textDelta
            : '';
      return { delta, errorText: '' };
    }
    return { delta: '', errorText: '' };
  } catch {
    return { delta: '', errorText: '' };
  }
}

/**
 * The AI SDK `useChat` transport pipes the body through `TextDecoderStream`, which
 * React Native's fetch stream does not provide. This reads the same UI-message
 * stream with `getReader` and speaks the same `/api/assistant/chat` body.
 *
 * @param {{
 *   accessToken: string | null | undefined;
 *   messages: Array<{ id: string; role: string; text: string }>;
 *   signal?: AbortSignal;
 *   onText: (text: string) => void;
 * }} params
 */
export async function streamAssistantChat({ accessToken, messages, signal, onText }) {
  const origin = resolveStripeMobileCheckoutOrigin();
  const httpsErr = productionWebApiHttpsGuard(origin);
  if (httpsErr) {
    throw new AssistantChatError(getAssistantCopy().checkConnection, {
      httpStatus: 0,
      code: 'network',
    });
  }

  const token = String(accessToken ?? '').trim();
  if (!token) {
    throw new AssistantChatError(getAssistantCopy().signInAgain, {
      httpStatus: 401,
      code: 'UNAUTHORIZED',
    });
  }

  let res;
  try {
    res = await fetch(`${origin}${ASSISTANT_API_ROUTES.CHAT}`, {
      method: 'POST',
      signal,
      headers: {
        Accept: 'text/event-stream, application/json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages: toAssistantUiMessages(messages) }),
    });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') throw err;
    throw new AssistantChatError(getAssistantCopy().checkConnection, {
      httpStatus: 0,
      code: 'network',
    });
  }

  if (!res.ok) {
    const payload = await readJson(res);
    const mapped = mapAssistantChatError(res.status, payload);
    throw new AssistantChatError(mapped.userMessage, {
      code: mapped.code,
      httpStatus: res.status,
      proRequired: mapped.proRequired,
      disableSend: mapped.disableSend,
    });
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const payload = await readJson(res);
    if (payload && payload.success === false) {
      const mapped = mapAssistantChatError(res.status || 500, payload);
      throw new AssistantChatError(mapped.userMessage, {
        code: mapped.code,
        httpStatus: res.status,
        proRequired: mapped.proRequired,
        disableSend: mapped.disableSend,
      });
    }
    return '';
  }

  let full = '';
  await readStreamBody(res, (line) => {
    const next = readAssistantStreamLine(line);
    if (next.errorText) {
      throw new AssistantChatError(next.errorText, { code: 'stream_error', httpStatus: 500 });
    }
    if (!next.delta) return;
    full += next.delta;
    onText(full);
  });
  return full;
}

/**
 * @param {Response} res
 */
async function readJson(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * @param {Response} res
 * @param {(line: string) => void} onLine
 */
async function readStreamBody(res, onLine) {
  const reader = res.body && typeof res.body.getReader === 'function' ? res.body.getReader() : null;
  if (!reader) {
    emitLines(await res.text(), onLine);
    return;
  }
  const decoder = new TextDecoder();
  let buffer = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) onLine(line);
  }
  buffer += decoder.decode();
  if (buffer.trim()) onLine(buffer);
}

/**
 * @param {string} text
 * @param {(line: string) => void} onLine
 */
function emitLines(text, onLine) {
  for (const line of String(text ?? '').split('\n')) onLine(line);
}
