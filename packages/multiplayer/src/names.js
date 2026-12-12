import { NAME_MAX } from './protocol.js';

// Fillers that render as blank but aren't in the control/format categories.
const INVISIBLE = /[\p{Cc}\p{Cf}\p{Co}\p{Cn}\p{Cs}͏ᅟᅠ឴឵᠎⠀ㅤﾠ]/gu;

const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;

/** Length in user-perceived characters (grapheme clusters), as the server counts it. */
export function nameLength(s) {
  if (segmenter) {
    let n = 0;
    for (const _ of segmenter.segment(s)) n++;
    return n;
  }
  return [...s].length;
}

/**
 * The server's name cleanup: NFC, whitespace to single spaces, control and invisible characters
 * removed, trimmed. Returns the cleaned name, or null if it isn't 1–20 characters. (The server also
 * checks a small blocklist; the local relay doesn't.)
 */
export function cleanName(raw) {
  if (typeof raw !== 'string') return null;
  const s = raw
    .normalize('NFC')
    .replace(/\s+/gu, ' ')
    .replace(INVISIBLE, '')
    .replace(/ {2,}/g, ' ')
    .trim();
  const len = nameLength(s);
  return len >= 1 && len <= NAME_MAX ? s : null;
}

/** "Sam" → "Sam 2" when "Sam" is taken (case-insensitive), keeping the result within 20 characters. */
export function uniqueName(name, taken) {
  const lower = new Set([...taken].map((n) => n.toLocaleLowerCase()));
  if (!lower.has(name.toLocaleLowerCase())) return name;
  for (let i = 2; ; i++) {
    const suffix = ` ${i}`;
    let base = name;
    while (nameLength(base) + suffix.length > NAME_MAX) base = [...base].slice(0, -1).join('');
    const candidate = base.trimEnd() + suffix;
    if (!lower.has(candidate.toLocaleLowerCase())) return candidate;
  }
}
