import { escapeHtml } from './escape.js';

// A unified-style diff from a Ref's cited lines plus the authored patch.
export function buildPrDiff(refStart, refLines, patch) {
  const removed = new Set(patch.filter((p) => p.op === 'remove').map((p) => p.line));
  const added = new Map();
  for (const p of patch) if (p.op === 'add') added.set(p.after, [...(added.get(p.after) ?? []), ...p.lines]);

  const rows = [];
  const pushAdded = (after) => {
    for (const text of added.get(after) ?? []) rows.push({ line: null, text, kind: 'add' });
  };
  pushAdded(refStart - 1);
  refLines.forEach((text, i) => {
    const line = refStart + i;
    rows.push({ line, text, kind: removed.has(line) ? 'remove' : 'context' });
    pushAdded(line);
  });

  const html = rows.map((row) => {
    const prefix = { add: '+', remove: '-', context: ' ' }[row.kind];
    const num = row.line == null ? '' : String(row.line).padStart(4, ' ');
    return `<div class="diff-line diff-${row.kind}"><span class="diff-gutter">${escapeHtml(num)}</span><span class="diff-prefix">${prefix}</span><code class="diff-text">${escapeHtml(row.text)}</code></div>`;
  });
  return `<div class="pr-diff">${html.join('')}</div>`;
}
