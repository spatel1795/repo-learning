import { createHash } from 'node:crypto';
import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';

// A Ref's hash covers its lines joined with "\n", line endings normalised, no trailing newline.
// Authors obtain path/lines/hash with `repolearn cite`; never invent or silently refresh hashes.
export function hashLines(lines) {
  return `sha256:${createHash('sha256').update(lines.join('\n')).digest('hex')}`;
}

// Reads a Ref's lines from the repo. Never reads outside `repoRoot`:
// absolute paths, `..` segments, and symlinks that escape the repo are refused.
// Returns { ok: true, lines, hash, fileLines } or { ok: false, reason, message }.
export async function readRef(repoRoot, ref) {
  const { path: refPath, lines: [start, end] } = ref;
  if (path.isAbsolute(refPath) || /^[a-zA-Z]:/.test(refPath) || refPath.startsWith('\\')) {
    return fail('absolute', `path "${refPath}" is absolute`);
  }
  if (refPath.split(/[\\/]/).includes('..')) {
    return fail('dotdot', `path "${refPath}" contains ".."`);
  }
  const root = await realpath(repoRoot);
  let real;
  try {
    real = await realpath(path.join(root, refPath));
  } catch {
    return fail('missing', `"${refPath}" does not exist in the repo`);
  }
  if (real !== root && !real.startsWith(root + path.sep)) {
    return fail('outside', `"${refPath}" resolves outside the repo`);
  }
  let text;
  try {
    text = await readFile(real, 'utf8');
  } catch {
    return fail('missing', `"${refPath}" is not a readable file`);
  }
  const fileLines = splitLines(text);
  if (start < 1 || end < start || end > fileLines.length) {
    return fail('range', `lines ${start}-${end} are outside "${refPath}" (${fileLines.length} lines)`);
  }
  const lines = fileLines.slice(start - 1, end);
  return { ok: true, lines, hash: hashLines(lines), fileLines: fileLines.length };
}

export function splitLines(text) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  if (lines.at(-1) === '') lines.pop();
  return lines;
}

// Ref citations in Markdown prose: [text](ref:name).
export function parseRefLinks(markdown) {
  return [...markdown.matchAll(/\[([^\]]*)\]\(ref:([^)\s]*)\)/g)].map((m) => ({ text: m[1], name: m[2] }));
}

function fail(reason, message) {
  return { ok: false, reason, message };
}
