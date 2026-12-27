import { createHash } from 'node:crypto';
import { renderMarkdown } from './markdown.js';
import { buildPrDiff } from './pr-diff.js';
import { escapeHtml } from './escape.js';
import { lineTextAt } from './refs-data.js';

// All practice markup is rendered here, escaped or sanitized; the runtime only shows,
// hides, and compares answers, and never turns data into HTML.
export function renderStepBlock(step, number, total, refs, mapLayers) {
  const prompt = renderMarkdown(step.prompt);
  let body = '';
  if (step.selfCheck) body = renderSelfCheck(step);
  else if (step.evidence) body = renderEvidence(step, refs);
  else if (step.interaction) body = renderInteraction(step, refs, mapLayers);
  return `<section class="practice-step" data-step-id="${escapeHtml(step.id)}" id="step-${escapeHtml(step.id)}">
  <h3 class="step-heading">Step ${number} of ${total}</h3>
  <div class="step-prompt">${prompt}</div>
  <div class="step-body">${body}</div>
</section>`;
}

function renderSelfCheck(step) {
  const id = escapeHtml(step.id);
  const { expertAnswer, checklist } = step.selfCheck;
  const items = checklist
    .map((item, i) => `<label class="check-item"><input type="checkbox" id="chk-${id}-${i}"> <span>${escapeHtml(item)}</span></label>`)
    .join('');
  return `<div class="self-check" data-step-id="${id}">
  <label class="self-label" for="answer-${id}">Your answer</label>
  <textarea id="answer-${id}" class="self-answer" rows="5"></textarea>
  <button type="button" class="reveal-btn" aria-controls="expert-${id}" aria-expanded="false">Reveal expert answer</button>
  <div class="expert-answer" id="expert-${id}" hidden>${renderMarkdown(expertAnswer)}</div>
  <fieldset class="checklist"><legend>Key points</legend>${items}</fieldset>
  <div class="step-feedback" aria-live="polite"><p class="ok" hidden>All key points checked. Nice work.</p></div>
</div>`;
}

function renderEvidence(step, refs) {
  const e = step.evidence;
  const id = escapeHtml(step.id);
  let inner;
  if (e.kind === 'click-line') {
    const ref = refs[e.ref];
    const lines = ref.snippets
      .map((s) => `<button type="button" class="line-btn" data-line="${s.line}"><span class="line-num">${s.line}</span><code>${escapeHtml(s.text)}</code></button>`)
      .join('');
    inner = `<p class="evidence-hint">Click the line that answers the prompt.</p>
  <div class="click-lines" role="group" aria-label="Lines ${ref.start} to ${ref.end} of ${escapeHtml(ref.path)}">${lines}</div>`;
  } else if (e.kind === 'order') {
    const items = shuffledForStep(step.id, e.items)
      .map((text) => {
        const t = escapeHtml(text);
        return `<li class="order-item"><span class="order-text">${t}</span><button type="button" class="move-up" aria-label="Move up: ${t}">Move up</button><button type="button" class="move-down" aria-label="Move down: ${t}">Move down</button></li>`;
      })
      .join('');
    inner = `<ol class="order-list" aria-label="Steps to put in order">${items}</ol>
  <button type="button" class="check-answer">Check order</button>`;
  } else {
    inner = `<label for="path-${id}">Repo-relative path</label>
  <input id="path-${id}" type="text" class="path-input" autocomplete="off" spellcheck="false">
  <button type="button" class="check-answer">Check</button>`;
  }
  return `<div class="evidence evidence-${e.kind}" data-step-id="${id}">
  ${inner}
  <div class="step-feedback" aria-live="polite"><p class="ok" hidden>Correct.</p><p class="try-again" hidden>Not quite. Try again.</p><div class="explanation" hidden>${renderMarkdown(e.explanation)}</div></div>
</div>`;
}

// Same order on every build; never the correct order, or the task would be solved already.
function shuffledForStep(stepId, items) {
  const key = (text) => createHash('sha256').update(`${stepId}\n${text}`).digest('hex');
  const shuffled = [...items].sort((a, b) => key(a).localeCompare(key(b)));
  return shuffled.every((text, i) => text === items[i]) ? [...shuffled.slice(1), shuffled[0]] : shuffled;
}

function renderInteraction(step, refs, mapLayers) {
  const { type, data } = step.interaction;
  let inner = '';
  if (type === 'bug-hunt') {
    inner = renderBugHunt(data, refs, escapeHtml(step.id));
  } else if (type === 'layer-sort-map') {
    inner = renderLayerSort(data, refs, mapLayers);
  } else if (type === 'decision-cards') {
    inner = renderDecisionCards(data);
  } else if (type === 'pr-review') {
    inner = renderPrReview(data, refs);
  }
  return `<div class="interaction interaction-${escapeHtml(type)}" data-step-id="${escapeHtml(step.id)}">${inner}</div>`;
}

function renderBugHunt(data, refs, id) {
  const symptom = renderMarkdown(data.symptom);
  const choices = data.candidates
    .map((c) => {
      const key = `${c.ref}:${c.line}`;
      const code = escapeHtml(lineTextAt(refs, c.ref, c.line));
      const label = `${escapeHtml(refs[c.ref]?.path ?? c.ref)}:${c.line}`;
      return `<li class="bug-candidate">
  <label class="bug-choice"><input type="radio" name="bug-${id}" value="${escapeHtml(key)}"> <span class="bug-meta">${label}</span></label>
  <pre class="code-snap"><code>${code}</code></pre>
  <button type="button" class="bug-inspect" data-ref="${escapeHtml(c.ref)}" data-line="${c.line}" aria-label="Inspect ${label} in Source">Inspect in Source</button>
</li>`;
    })
    .join('');
  const hints = (data.hints ?? [])
    .map(
      (text, i) =>
        `<details class="bug-hint"><summary>Hint ${i + 1}</summary><div class="md">${renderMarkdown(text)}</div></details>`,
    )
    .join('');
  const help = `<div class="bug-help">
  <p class="bug-help-intro">Retry as often as you need.${hints ? ' Open a hint for a clue.' : ''} Reveal shows the answer and makes this attempt review-only.</p>
  ${hints ? `<div class="bug-hints">${hints}</div>` : ''}
  <button type="button" class="bug-reveal-btn" aria-expanded="false" aria-controls="bug-key-${id}">Reveal answer (review only)</button>
</div>`;
  return `<p class="interaction-label">Symptom</p><div class="bug-symptom">${symptom}</div>
<p class="interaction-label">Which line is the root cause?</p>
<fieldset class="bug-candidates-field"><legend class="sr-only">Root cause candidates</legend><ul class="bug-candidates">${choices}</ul></fieldset>
<button type="button" class="bug-check primary">Check answer</button>
<div class="step-feedback" aria-live="polite"><p class="ok" hidden>Correct.</p><p class="try-again" hidden></p></div>
${help}
<div class="bug-answer-key" id="bug-key-${id}" hidden><h4>Answer key (review only)</h4><ul>${data.candidates.map(c =>
    `<li>${c.rootCause ? 'Root cause' : 'Not the cause'}: ${escapeHtml(refs[c.ref].path)}:${c.line} — ${escapeHtml(c.why)}</li>`
  ).join('')}</ul></div>`;
}

function renderLayerSort(data, refs, mapLayers) {
  const layerTitles = new Map((mapLayers ?? []).map((l) => [l.id, l.title]));
  const items = data.items
    .map((item) => {
      let snap = '';
      if (item.ref) {
        const ref = refs[item.ref];
        const code = ref?.snippets.map((s) => escapeHtml(s.text)).join('\n') ?? '';
        snap = `<pre class="code-snap"><code>${code}</code></pre>`;
      }
      return `<li class="layer-item"><strong>${escapeHtml(item.label)}</strong>${snap}</li>`;
    })
    .join('');
  const layers = data.items
    .map((i) => i.layer)
    .filter((v, idx, a) => a.indexOf(v) === idx)
    .sort()
    .map((id) => `<li><span class="layer-id">${escapeHtml(id)}</span> — ${escapeHtml(layerTitles.get(id) ?? id)}</li>`)
    .join('');
  const key = renderAnswerKey(
    data.items.map((item) => ({
      label: item.label,
      correct: item.layer,
      why: `Belongs in layer ${item.layer}.`,
    })),
    'Layer mapping',
    true,
  );
  return `<p class="interaction-label">Layers</p><ul class="layer-list">${layers}</ul><p class="interaction-label">Items</p><ul class="layer-items">${items}</ul>${key}`;
}

function renderDecisionCards(data) {
  const scenario = renderMarkdown(data.scenario);
  const opts = data.options
    .map((o) => `<li class="decision-option"><strong>${escapeHtml(o.label)}</strong></li>`)
    .join('');
  const key = renderAnswerKey(
    data.options.map((o) => ({ label: o.label, correct: o.best, why: o.why })),
    'Best option',
  );
  return `<div class="decision-scenario">${scenario}</div><ul class="decision-options">${opts}</ul>${key}`;
}

function renderPrReview(data, refs) {
  const ref = refs[data.ref];
  const diff =
    ref && data.patch
      ? buildPrDiff(ref.start, ref.snippets.map((s) => s.text), data.patch)
      : '<p class="muted">Diff unavailable.</p>';
  const key = renderAnswerKey(
    data.findings.map((f) => ({ label: f.text, correct: f.real, why: f.why })),
    'Review comments',
  );
  return `<h4 class="pr-title">${escapeHtml(data.title)}</h4><p>${escapeHtml(data.description)}</p>${diff}${key}`;
}

function renderAnswerKey(rows, title, layerMode = false) {
  const lines = rows
    .map((r) => {
      const flag = layerMode ? `→ ${escapeHtml(String(r.correct))}` : r.correct ? '✓' : '✗';
      return `<li><span class="answer-flag">${flag}</span> <span>${escapeHtml(r.label)}</span> — ${escapeHtml(r.why)}</li>`;
    })
    .join('');
  return `<details class="answer-key"><summary>Show ${escapeHtml(title)} answer key</summary><ul class="answer-list">${lines}</ul></details>`;
}

// Answer keys the runtime compares against. Plain data only, never markup.
export function evidenceAnswer(step) {
  const e = step.evidence;
  if (e?.kind === 'click-line') return { kind: 'click-line', line: e.line };
  if (e?.kind === 'order') return { kind: 'order', items: e.items };
  if (e?.kind === 'find-file') return { kind: 'find-file', path: e.path };
  return null;
}

export function interactionAnswer(step) {
  const inter = step.interaction;
  if (inter?.type !== 'bug-hunt') return null;
  const root = inter.data.candidates.find((c) => c.rootCause);
  if (!root) return null;
  return {
    kind: 'bug-hunt',
    rootKey: `${root.ref}:${root.line}`,
    candidates: inter.data.candidates.map((c) => ({
      key: `${c.ref}:${c.line}`,
      nudge: c.nudge,
    })),
  };
}