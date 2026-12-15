import { readRef } from '../refs.js';

export async function resolveLessonRefs(repoRoot, lessonJson) {
  const refs = {};
  for (const [name, ref] of Object.entries(lessonJson.refs ?? {}).sort(([a], [b]) => a.localeCompare(b))) {
    const result = await readRef(repoRoot, ref);
    if (!result.ok) continue;
    const [start] = ref.lines;
    const snippets = result.lines.map((text, i) => ({ line: start + i, text }));
    refs[name] = { path: ref.path, start, end: ref.lines[1], snippets };
  }
  return refs;
}

export function lineTextAt(refs, refName, lineNo) {
  const ref = refs[refName];
  if (!ref) return '';
  const hit = ref.snippets.find((s) => s.line === lineNo);
  return hit?.text ?? '';
}