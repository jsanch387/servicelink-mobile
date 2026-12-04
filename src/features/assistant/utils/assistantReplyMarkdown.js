const BULLET = /^\s*[-*•]\s+/;
const NUMBERED = /^\s*\d+[.)]\s+/;
const HEADING = /^\s*#{1,6}\s+/;
const INLINE = /(\*\*[^*\n]+\*\*)|(\$\d[\d,]*(?:\.\d{1,2})?)/g;

/**
 * Light markdown, matching the web assistant reply: paragraphs, lists, bold, and money.
 * @param {string} source
 * @returns {Array<{ type: 'paragraph' | 'heading' | 'bullets' | 'numbered'; text?: string; items?: string[] }>}
 */
export function parseAssistantReply(source) {
  const text = String(source ?? '')
    .replace(/\r\n/g, '\n')
    .trim();
  if (!text) return [];

  return text
    .split(/\n{2,}/)
    .map((block) => parseBlock(block))
    .filter(Boolean);
}

/**
 * @param {string} block
 */
function parseBlock(block) {
  const lines = block.split('\n');
  const content = lines.map((line) => line.trim()).filter(Boolean);
  if (content.length === 0) return null;
  if (content.every((line) => BULLET.test(line))) {
    return { type: 'bullets', items: content.map((line) => line.replace(BULLET, '')) };
  }
  if (content.every((line) => NUMBERED.test(line))) {
    return { type: 'numbered', items: content.map((line) => line.replace(NUMBERED, '')) };
  }
  if (content.length === 1 && HEADING.test(content[0])) {
    return { type: 'heading', text: content[0].replace(HEADING, '') };
  }
  return { type: 'paragraph', text: lines.join('\n').trim() };
}

/**
 * @param {string} text
 * @returns {Array<{ type: 'text' | 'strong'; text: string }>}
 */
export function parseAssistantInline(text) {
  const source = String(text ?? '');
  /** @type {Array<{ type: 'text' | 'strong'; text: string }>} */
  const parts = [];
  let last = 0;
  for (const match of source.matchAll(INLINE)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ type: 'text', text: source.slice(last, index) });
    const token = match[0];
    parts.push({
      type: 'strong',
      text: token.startsWith('**') ? token.slice(2, -2) : token,
    });
    last = index + token.length;
  }
  if (last < source.length) parts.push({ type: 'text', text: source.slice(last) });
  return parts.length > 0 ? parts : [{ type: 'text', text: source }];
}
