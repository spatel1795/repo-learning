import { readRef } from './refs.js';
import { scanLinesForSecret } from './rules/secrets.js';

// Deterministic Ref authoring: same path, symlink, range, secret, and line-ending rules as check.
export async function cite(repoRoot, { path: refPath, start, end }) {
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start) {
    return fail('range', `lines must be inclusive 1-based integers with end >= start (got ${start}-${end})`);
  }
  const ref = { path: refPath, lines: [start, end] };
  const result = await readRef(repoRoot, ref);
  if (!result.ok) {
    return fail(result.reason, result.message);
  }
  const secret = scanLinesForSecret(result.lines);
  if (secret) {
    return fail('secret', `Cited lines contain a possible secret: ${secret.message}`);
  }
  return {
    ok: true,
    ref: { ...ref, hash: result.hash },
    preview: result.lines,
  };
}

export function parseLineRange(text) {
  const m = String(text).trim().match(/^(\d+)-(\d+)$/);
  if (!m) return null;
  return { start: Number(m[1]), end: Number(m[2]) };
}

function fail(reason, message) {
  return { ok: false, reason, message };
}