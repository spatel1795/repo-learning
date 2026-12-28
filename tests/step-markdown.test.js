import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderStepBlock } from '../cli/lib/render/steps.js';
import { stepMarkdown } from '../cli/lib/rules/prose.js';

// Every learner-visible string is a distinct bold token. Fields rendered as Markdown show
// <strong>fN</strong>; escaped fields keep the asterisks. Checks that run over stepMarkdown
// must see exactly the Markdown the build renders.
let n = 0;
const md = () => `**f${++n}**`;
const ref = { path: 'app/x.py', start: 1, end: 2, snippets: [{ line: 1, text: 'a' }, { line: 2, text: 'b' }] };
const refs = { r: ref };

const steps = [
  { id: 'self', prompt: md(), selfCheck: { expertAnswer: md(), checklist: [md()] } },
  { id: 'click', prompt: md(), evidence: { kind: 'click-line', ref: 'r', line: 1, explanation: md() } },
  { id: 'order', prompt: md(), evidence: { kind: 'order', items: [md(), md()], explanation: md() } },
  { id: 'file', prompt: md(), evidence: { kind: 'find-file', path: 'app/x.py', explanation: md() } },
  {
    id: 'bug', prompt: md(),
    interaction: { type: 'bug-hunt', data: { symptom: md(), hints: [md(), md()], candidates: [{ ref: 'r', line: 1, rootCause: true, why: md() }] } },
  },
  {
    id: 'layers', prompt: md(),
    interaction: { type: 'layer-sort-map', data: { items: [{ label: md(), layer: 'L1', ref: 'r' }] } },
  },
  {
    id: 'cards', prompt: md(),
    interaction: { type: 'decision-cards', data: { scenario: md(), options: [{ label: md(), best: true, why: md() }] } },
  },
  {
    id: 'pr', prompt: md(),
    interaction: { type: 'pr-review', data: { title: md(), description: md(), ref: 'r', findings: [{ text: md(), real: true, why: md() }] } },
  },
];

for (const step of steps) {
  test(`stepMarkdown lists exactly the Markdown the build renders for step "${step.id}"`, () => {
    const html = renderStepBlock(step, 1, 1, refs, [{ id: 'L1', title: 'Layer' }]);
    const rendered = [...html.matchAll(/<strong>(f\d+)<\/strong>/g)].map((m) => m[1]).sort();
    const listed = stepMarkdown(step).flatMap((s) => [...s.matchAll(/\*\*(f\d+)\*\*/g)].map((m) => m[1])).sort();
    assert.deepEqual(listed, rendered);
  });
}
