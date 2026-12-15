import { parseRefLinks } from '../refs.js';

const BOLD_RE = /\*\*([^*]+)\*\*|__([^_]+)__/g;

export function stripCodeSpans(text) {
  return text.replace(/`+[^`]*`+/g, ' ');
}

export function stripFencedCode(text) {
  return text.replace(/```[\s\S]*?```/g, '\n');
}

export function findBoldTerms(markdown) {
  const body = stripFencedCode(markdown);
  const terms = [];
  for (const line of body.split('\n')) {
    const lineNoCode = stripCodeSpans(line);
    for (const m of lineNoCode.matchAll(BOLD_RE)) {
      terms.push((m[1] ?? m[2]).trim());
    }
  }
  return terms;
}

export function glossaryLookup(glossary) {
  const set = new Set();
  for (const entry of glossary?.terms ?? []) {
    set.add(entry.term.toLowerCase());
    for (const a of entry.aliases ?? []) set.add(a.toLowerCase());
  }
  return set;
}

export function linkTextOnly(markdown) {
  return markdown.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
}

function wordsInSentence(sentence) {
  let s = linkTextOnly(sentence);
  const codeWords = [];
  s = s.replace(/`+([^`]*)`+/g, (_, inner) => {
    codeWords.push(...inner.trim().split(/\s+/).filter(Boolean));
    return ' ';
  });
  s = s.replace(/\*\*([^*]+)\*\*|__([^_]+)__/g, '$1');
  const proseWords = s.split(/\s+/).filter(Boolean);
  return proseWords.length + codeWords.length;
}

function sentenceChunks(stageText) {
  const chunks = [];
  let para = [];
  const flushPara = () => {
    if (para.length) chunks.push(para.join(' '));
    para = [];
  };
  for (const raw of stageText.split('\n')) {
    const line = raw.trim();
    if (!line) {
      flushPara();
      continue;
    }
    if (/^#{1,6}\s/.test(line) || /^[-*+]\s+/.test(line)) {
      flushPara();
      const prose = line.replace(/^#{1,6}\s+/, '').replace(/^[-*+]\s+/, '');
      chunks.push(prose);
      continue;
    }
    para.push(line);
  }
  flushPara();
  return chunks;
}

function splitSentences(chunk) {
  const parts = linkTextOnly(chunk).split(/(?<=[.!?])\s+/);
  return parts.map((p) => p.trim()).filter(Boolean);
}

export function findLongSentences(stageText, limit = 30) {
  const hits = [];
  for (const chunk of sentenceChunks(stageText)) {
    for (const sentence of splitSentences(chunk)) {
      const n = wordsInSentence(sentence);
      if (n > limit) {
        const preview = sentence.split(/\s+/).slice(0, 5).join(' ');
        hits.push({ words: n, preview });
      }
    }
  }
  return hits;
}

export function collectMdRefNames(markdown) {
  return parseRefLinks(markdown).map((r) => r.name);
}