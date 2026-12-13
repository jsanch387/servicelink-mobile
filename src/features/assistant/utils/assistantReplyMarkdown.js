const BULLET = /^\s*[-*+•–—]\s+/;
const NUMBERED = /^\s*\d+[.)]\s+/;
/** ATX heading. Models often omit the space (`###Summary`) and the blank line around it. */
const HEADING = /^\s{0,3}#{1,6}(?:\s+|(?=[^\s#]))/;
const RULE = /^([-*_])\1{2,}$/;
const HASHES_ONLY = /^#{1,6}$/;
const LINK_DEF = /^\[[^\]]+\]:\s+\S+$/;
const MONEY = /^\$\d[\d,]*(?:\.\d{1,2})?/;

/**
 * Light markdown for assistant replies. Headings, lists, bold, and money render.
 * Links, quotes, rules, tables, checks, and code fences are flattened so the marks do not show.
 * @param {string} source
 * @returns {Array<{ type: 'paragraph' | 'heading' | 'bullets' | 'numbered'; text?: string; items?: string[] }>}
 */
export function parseAssistantReply(source) {
  const text = normalizeSource(source);
  if (!text) return [];

  /** @type {Array<{ type: 'paragraph' | 'heading' | 'bullets' | 'numbered'; text?: string; items?: string[] }>} */
  const blocks = [];
  /** @type {{ type: 'paragraph' | 'bullets' | 'numbered' | 'table'; lines: string[]; rows: Array<string[] | 'rule'> } | null} */
  let run = null;
  let pendingHeading = false;

  const flush = () => {
    if (!run) return;
    if (run.type === 'paragraph') {
      if (run.lines.length === 1) {
        const label = wrappedLabel(run.lines[0]);
        if (label) {
          blocks.push({ type: 'heading', text: label });
          run = null;
          return;
        }
      }
      const paragraph = run.lines.join('\n').trim();
      if (paragraph) blocks.push({ type: 'paragraph', text: paragraph });
    } else if (run.type === 'table') {
      const items = tableItems(run.rows);
      if (items.length > 0) blocks.push({ type: 'bullets', items });
    } else {
      const marker = run.type === 'bullets' ? BULLET : NUMBERED;
      const items = run.lines.map((line) => listItemText(line, marker)).filter(Boolean);
      if (items.length > 0) blocks.push({ type: run.type, items });
    }
    run = null;
  };

  const takeParagraph = (line) => {
    if (pendingHeading) {
      pendingHeading = false;
      const title = cleanMarks(line);
      if (title) blocks.push({ type: 'heading', text: title });
      return;
    }
    if (!run || run.type !== 'paragraph') {
      flush();
      run = { type: 'paragraph', lines: [], rows: [] };
    }
    run.lines.push(line);
  };

  for (const rawLine of text.split('\n')) {
    const line = rawLine
      .trim()
      .replace(/^(?:>\s?)+/, '')
      .trim();
    if (!line) {
      flush();
      continue;
    }
    if (LINK_DEF.test(line)) continue;
    if (RULE.test(line)) {
      if (promoteShortTitle(blocks, run)) run = null;
      else flush();
      continue;
    }
    if (HASHES_ONLY.test(line)) {
      flush();
      pendingHeading = true;
      continue;
    }
    if (HEADING.test(line)) {
      flush();
      pendingHeading = false;
      const title = headingText(line);
      if (title) blocks.push({ type: 'heading', text: title });
      continue;
    }

    const tableRow = readTableRow(line);
    if (tableRow) {
      pendingHeading = false;
      if (!run || run.type !== 'table') {
        flush();
        run = { type: 'table', lines: [], rows: [] };
      }
      run.rows.push(tableRow);
      continue;
    }

    const kind = BULLET.test(line) ? 'bullets' : NUMBERED.test(line) ? 'numbered' : 'paragraph';
    if (kind === 'paragraph') {
      takeParagraph(line);
      continue;
    }
    pendingHeading = false;
    if (!run || run.type !== kind) {
      flush();
      run = { type: kind, lines: [], rows: [] };
    }
    run.lines.push(line);
  }
  flush();
  return blocks;
}

/**
 * @param {string} text
 * @returns {Array<{ type: 'text' | 'strong'; text: string }>}
 */
export function parseAssistantInline(text) {
  const source = presentInlineSource(text);
  /** @type {Array<{ type: 'text' | 'strong'; text: string }>} */
  const parts = [];
  let cursor = 0;
  let plainStart = 0;

  const flushPlain = (end) => {
    pushPart(parts, 'text', source.slice(plainStart, end));
  };

  while (cursor < source.length) {
    const found = findNextMark(source, cursor);
    if (!found) break;
    const afterMark = found.index + found.mark.length;
    if (found.kind === 'money') {
      flushPlain(found.index);
      pushPart(parts, 'strong', found.mark);
      cursor = afterMark;
      plainStart = cursor;
      continue;
    }
    const close = source.indexOf(found.mark, afterMark);
    const inner = close === -1 ? '' : source.slice(afterMark, close);
    const closed = close !== -1 && !inner.includes('\n') && inner.trim();
    if (!closed) {
      if (found.kind === 'strong' || found.kind === 'code') {
        flushPlain(found.index);
        cursor = afterMark;
        plainStart = cursor;
        continue;
      }
      cursor = found.index + 1;
      continue;
    }
    flushPlain(found.index);
    pushPart(parts, found.kind === 'strong' ? 'strong' : 'text', inner.trim());
    cursor = close + found.mark.length;
    plainStart = cursor;
  }
  flushPlain(source.length);
  return parts.length > 0 ? parts : [{ type: 'text', text: source }];
}

/**
 * @param {string} source
 */
function normalizeSource(source) {
  return String(source ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[\u200b\u200c\u200d\ufeff]/g, '')
    .replace(/<((?:https?:\/\/|mailto:)[^>\s]+)>/gi, '$1')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?(?:strong|b)>/gi, '**')
    .replace(/<\/?(?:em|i)>/gi, '')
    .replace(/<\/?[a-z][a-z0-9]*\b[^>\n]*>/gi, '')
    .replace(/\\([\\`*_{}[\]()#+\-.!])/g, '$1')
    .replace(/```[^\n]*\n([\s\S]*?)```/g, (_, inner) => `\n${String(inner).trim()}\n`)
    .replace(/```[^\n]*\n([\s\S]*)$/g, (_, inner) => `\n${String(inner).trim()}\n`)
    .replace(/([^\n/#])[ \t]*(#{2,6})(?=\s*[^\s#])/g, '$1\n$2')
    .trim();
}

/**
 * @param {string} text
 */
function presentInlineSource(text) {
  return String(text ?? '')
    .replace(/!\[([^\]]*)\]\([^)\n]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)\n]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1');
}

/**
 * @param {string} source
 * @param {number} from
 * @returns {{ index: number; mark: string; kind: 'strong' | 'code' | 'money' | 'em' } | null}
 */
function findNextMark(source, from) {
  for (let index = from; index < source.length; index += 1) {
    const triple = source.slice(index, index + 3);
    if (triple === '***' || triple === '___') return { index, mark: triple, kind: 'strong' };
    const pair = source.slice(index, index + 2);
    if (pair === '**' || pair === '__' || pair === '~~') {
      return { index, mark: pair, kind: pair === '~~' ? 'em' : 'strong' };
    }
    const char = source[index];
    if (char === '`') return { index, mark: '`', kind: 'code' };
    if (char === '$') {
      const money = source.slice(index).match(MONEY);
      if (money) return { index, mark: money[0], kind: 'money' };
    }
    if ((char === '*' || char === '_') && isItalicOpen(source, index, char)) {
      return { index, mark: char, kind: 'em' };
    }
  }
  return null;
}

/**
 * @param {string} source
 * @param {number} index
 * @param {string} mark
 */
function isItalicOpen(source, index, mark) {
  const prev = source[index - 1];
  const next = source[index + 1];
  if (!next || /\s/.test(next) || next === mark) return false;
  if (prev && /[A-Za-z0-9]/.test(prev)) return false;
  return true;
}

/**
 * @param {Array<{ type: string; text: string }>} parts
 * @param {'text' | 'strong'} type
 * @param {string} text
 */
function pushPart(parts, type, text) {
  if (!text) return;
  const prev = parts[parts.length - 1];
  if (prev && prev.type === type) {
    prev.text += text;
    return;
  }
  parts.push({ type, text });
}

/**
 * @param {string} line
 */
function headingText(line) {
  return cleanMarks(line.replace(/^\s{0,3}#{1,6}\s*/, '').replace(/\s+#+\s*$/, ''));
}

/**
 * @param {string} value
 */
function cleanMarks(value) {
  return String(value)
    .replace(/(\*{2,3}|_{2,3}|`)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * A short fully-bold line is a section label, not a sentence.
 * @param {string} line
 */
function wrappedLabel(line) {
  const match = String(line).match(/^(\*{2,3}|_{2,3})(.+)\1$/);
  if (!match) return null;
  const title = match[2].trim();
  if (!isHeadingLike(title)) return null;
  return title;
}

/**
 * @param {string} line
 */
function isHeadingLike(line) {
  const title = cleanMarks(line);
  if (!title || title.length > 48) return false;
  if (!/[A-Za-z]/.test(title)) return false;
  if (/[.!?]/.test(title)) return false;
  if (/^\$[\d,.]+$/.test(title)) return false;
  return true;
}

/**
 * @param {string} line
 * @param {RegExp} marker
 */
function listItemText(line, marker) {
  return line
    .replace(marker, '')
    .replace(/^\[(?: |x|X)\]\s*/, '')
    .replace(/^[☐☑✓✔]\s*/, '')
    .trim();
}

/**
 * A `---` under a short label is a heading underline. Returns true when that label
 * was the open run, so the caller can drop it instead of flushing it again.
 * @param {Array<{ type: string; text?: string }>} blocks
 * @param {{ type: string; lines: string[] } | null} run
 */
function promoteShortTitle(blocks, run) {
  if (run?.type === 'paragraph' && run.lines.length === 1 && isHeadingLike(run.lines[0])) {
    const title = cleanMarks(run.lines[0]);
    if (title) blocks.push({ type: 'heading', text: title });
    return true;
  }
  const last = blocks[blocks.length - 1];
  if (
    !run &&
    last?.type === 'paragraph' &&
    last.text &&
    !last.text.includes('\n') &&
    isHeadingLike(last.text)
  ) {
    blocks.pop();
    blocks.push({ type: 'heading', text: cleanMarks(last.text) });
  }
  return false;
}

/**
 * @param {string} line
 * @returns {string[] | 'rule' | null}
 */
function readTableRow(line) {
  const trimmed = line.trim();
  if (!trimmed.startsWith('|') || trimmed.indexOf('|', 1) === -1) return null;
  const cells = trimmed
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
  if (cells.length < 2) return null;
  if (cells.every((cell) => /^:?-{3,}:?$/.test(cell))) return 'rule';
  return cells;
}

/**
 * @param {Array<string[] | 'rule'>} rows
 */
function tableItems(rows) {
  /** @type {string[]} */
  const data = [];
  for (const row of rows) {
    if (row === 'rule') {
      if (data.length === 1) data.pop();
      continue;
    }
    const line = row.filter(Boolean).join(' — ');
    if (line) data.push(line);
  }
  return data;
}
