import { collectMdRefNames, stepMarkdown } from './prose.js';

export function checkInteractionData(type, data, layerIds, refs, add) {
  if (type === 'bug-hunt') {
    const roots = (data.candidates ?? []).filter((c) => c.rootCause);
    if (roots.length !== 1) {
      add(`bug hunt must have exactly one root cause (found ${roots.length})`);
    }
    const lines = new Set();
    for (const candidate of data.candidates ?? []) {
      const key = `${refs[candidate.ref]?.path}:${candidate.line}`;
      if (lines.has(key)) add('bug hunt candidates must identify distinct Source lines');
      lines.add(key);
    }
    return;
  }
  if (type === 'decision-cards') {
    const best = (data.options ?? []).filter((o) => o.best);
    if (best.length !== 1) {
      add(`decision cards must have exactly one best option (found ${best.length})`);
    }
    return;
  }
  if (type === 'pr-review') {
    const real = (data.findings ?? []).filter((f) => f.real);
    if (real.length < 1) add('pr-review must have at least one real finding');
    return;
  }
  if (type === 'layer-sort-map') {
    for (const item of data.items ?? []) {
      if (item.layer && !layerIds.has(item.layer)) {
        add(`layer-sort item references unknown layer "${item.layer}"`);
      }
    }
  }
}

export function interactionRefNames(type, data) {
  const names = [];
  if (type === 'bug-hunt') {
    for (const c of data.candidates ?? []) {
      if (c.ref) names.push(c.ref);
    }
  } else if (type === 'layer-sort-map') {
    for (const item of data.items ?? []) {
      if (item.ref) names.push(item.ref);
    }
  } else if (type === 'pr-review' && data.ref) {
    names.push(data.ref);
  }
  return names;
}

/** Every Ref a step shows: links in its Markdown, its click-line target and its Interaction's Refs. */
export function stepRefNames(step) {
  return [
    ...stepMarkdown(step).flatMap(collectMdRefNames),
    ...(step.evidence?.ref ? [step.evidence.ref] : []),
    ...(step.interaction ? interactionRefNames(step.interaction.type, step.interaction.data) : []),
  ];
}

export function checkLineRanges(step, refs, add) {
  const ev = step.evidence;
  if (ev?.kind === 'click-line' && ev.ref && ev.line != null && refs[ev.ref]) {
    const [first, last] = refs[ev.ref].lines;
    if (ev.line < first || ev.line > last) {
      add(`click-line line ${ev.line} is outside ref "${ev.ref}" (${first}-${last})`);
    }
  }
  const inter = step.interaction;
  if (!inter) return;
  const { type, data } = inter;
  if (type === 'bug-hunt') {
    for (const c of data.candidates ?? []) {
      const ref = refs[c.ref];
      if (!ref || c.line == null) continue;
      const [first, last] = ref.lines;
      if (c.line < first || c.line > last) {
        add(`bug-hunt candidate line ${c.line} is outside ref "${c.ref}" (${first}-${last})`);
      }
    }
  }
  if (type === 'pr-review') {
    const ref = refs[data.ref];
    if (!ref) return;
    const [first, last] = ref.lines;
    for (const op of data.patch ?? []) {
      if (op.op === 'remove' && op.line != null) {
        if (op.line < first || op.line > last) {
          add(`pr-review remove line ${op.line} is outside ref "${data.ref}" (${first}-${last})`);
        }
      }
      if (op.op === 'add' && op.after != null) {
        if (op.after < first - 1 || op.after > last) {
          add(`pr-review add after ${op.after} is outside ref "${data.ref}" (${first - 1}-${last})`);
        }
      }
    }
  }
}