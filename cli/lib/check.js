import { loadCourseFolder, courseLessons, parseLessonMarkdown } from './course-folder.js';
import { readRef, parseRefLinks } from './refs.js';
import { validate } from './schemas.js';
import { gitHead } from './git-head.js';
import { scanLinesForSecret } from './rules/secrets.js';
import {
  collectMdRefNames,
  findBoldTerms,
  findLongSentences,
  glossaryLookup,
  glossaryUsage,
} from './rules/prose.js';
import { layerTaughtByRefs, repoPathExists } from './rules/map.js';
import {
  checkInteractionData,
  checkLineRanges,
  interactionRefNames,
} from './rules/interactions.js';

const ORDER = { block: 0, warn: 1 };

export async function check(courseDir, { repo }) {
  const folder = await loadCourseFolder(courseDir);
  const head = await gitHead(repo);
  const findings = [];
  const add = (severity, rule, file, message, extra = {}) =>
    findings.push({ severity, rule, file, ...extra, message });

  for (const { file, message } of folder.parseErrors) add('block', 'json-parse', file, message);

  for (const [kind, data] of [
    ['course', folder.course],
    ['glossary', folder.glossary],
    ['map', folder.map],
  ]) {
    const file = `${kind}.json`;
    if (data === null) {
      if (!folder.parseErrors.some((e) => e.file === file)) add('block', 'missing-file', file, `${file} is missing`);
      continue;
    }
    for (const e of validate(kind, data)) add('block', 'schema', file, `${e.path || '/'}: ${e.message}`);
  }

  const listedIds = new Set();
  const listedDup = new Set();
  const lessonMeta = new Map();
  if (folder.course) {
    for (const entry of courseLessons(folder.course)) {
      if (listedIds.has(entry.id)) listedDup.add(entry.id);
      listedIds.add(entry.id);
      lessonMeta.set(entry.id, entry);
    }
    for (const id of listedDup) {
      add('block', 'lesson-duplicate', 'course.json', `Lesson id "${id}" is listed more than once`);
    }
    for (const id of listedIds) {
      const lesson = folder.lessons.get(id);
      if (!lesson || (!lesson.md && !lesson.json)) {
        add('block', 'lesson-missing', 'course.json', `Lesson "${id}" has no lessons/${id}.md or .json`);
      }
    }
    if (folder.course.sampleLesson && !listedIds.has(folder.course.sampleLesson)) {
      add('block', 'sample-lesson', 'course.json', `sampleLesson "${folder.course.sampleLesson}" is not in the course`);
    }
    if (folder.course.repo?.commit && head && folder.course.repo.commit !== head) {
      add(
        'warn',
        'repo-commit',
        'course.json',
        `repo.commit is ${folder.course.repo.commit} but the repo HEAD is ${head}`,
      );
    }
  }

  for (const [id, lesson] of folder.lessons) {
    const mdPath = lesson.mdPath ?? `lessons/${id}.md`;
    const jsonPath = lesson.jsonPath ?? `lessons/${id}.json`;
    if (lesson.md && !lesson.json) {
      add('block', 'lesson-pair', mdPath, `lessons/${id}.json is missing`);
    }
    if (lesson.json && !lesson.md) {
      add('block', 'lesson-pair', jsonPath, `lessons/${id}.md is missing`);
    }
    if (!listedIds.has(id) && (lesson.md || lesson.json)) {
      const file = lesson.jsonPath ?? lesson.mdPath ?? mdPath;
      add('warn', 'lesson-unlisted', file, `Lesson "${id}" is not listed in course.json`);
    }
  }

  const glossarySet = glossaryLookup(folder.glossary);
  const layerIds = new Set((folder.map?.layers ?? []).map((l) => l.id));
  const allRefPaths = [];

  if (folder.map) {
    for (const layer of folder.map.layers ?? []) {
      for (const p of layer.paths ?? []) {
        if (!(await repoPathExists(repo, p))) {
          add('warn', 'map-path', 'map.json', `Layer "${layer.id}" path does not exist in the repo: ${p}`);
        }
      }
    }
    for (const flow of folder.map.flows ?? []) {
      for (const step of flow.steps ?? []) {
        if (!(await repoPathExists(repo, step.path))) {
          add('warn', 'map-path', 'map.json', `Flow "${flow.id}" step path does not exist in the repo: ${step.path}`);
        }
      }
    }
  }

  for (const lesson of folder.lessons.values()) {
    if (lesson.md) {
      // Citations can only be judged against a lesson .json that exists and validates.
      const refsKnown = lesson.json !== null && validate('lesson', lesson.json).length === 0;
      const stages = parseLessonMarkdown(lesson.md);
      if (!stages.wrapUp) {
        add('block', 'lesson-structure', lesson.mdPath, 'Missing ## Wrap up', { lesson: lesson.id });
      }
      const proseParts = [stages.learn, stages.practice, stages.wrapUp].filter(Boolean);
      for (const text of proseParts) {
        for (const term of findBoldTerms(text)) {
          if (!glossarySet.has(term.toLowerCase())) {
            add('warn', 'term-undefined', lesson.mdPath, `Term "${term}" is not in glossary.json`, { lesson: lesson.id });
          }
        }
        for (const { words, preview } of findLongSentences(text)) {
          add('warn', 'long-sentence', lesson.mdPath, `Sentence has ${words} words (over 30): "${preview}…"`, {
            lesson: lesson.id,
          });
        }
        if (refsKnown) {
          for (const name of collectMdRefNames(text)) checkRefDefined(lesson, name, lesson.mdPath, null, add);
        }
      }
    }
  }

  for (const lesson of folder.lessons.values()) {
    if (!lesson.json) continue;
    const file = lesson.jsonPath;
    if (lesson.json.id && lesson.json.id !== lesson.id) {
      add('block', 'lesson-id', file, `Lesson json id "${lesson.json.id}" does not match filename "${lesson.id}"`, {
        lesson: lesson.id,
      });
    }

    const errors = validate('lesson', lesson.json);
    for (const e of errors) add('block', 'schema', file, `${e.path || '/'}: ${e.message}`, { lesson: lesson.id });
    if (errors.length) continue;

    const refs = lesson.json.refs ?? {};
    for (const [name, ref] of Object.entries(refs)) {
      const result = await readRef(repo, ref);
      if (!result.ok) {
        const rule = ['absolute', 'dotdot', 'outside'].includes(result.reason) ? 'ref-path' : 'ref-missing';
        add('block', rule, file, `Ref "${name}": ${result.message}`, { lesson: lesson.id });
      } else {
        if (result.hash !== ref.hash) {
          add('block', 'ref-drift', file, `Ref "${name}" (${ref.path}:${ref.lines.join('-')}) no longer matches the repo`, {
            lesson: lesson.id,
          });
        }
        const secret = scanLinesForSecret(result.lines);
        if (secret) {
          add('block', 'secret', file, `Ref "${name}": ${secret.message}`, { lesson: lesson.id });
        }
        allRefPaths.push(ref.path);
      }
    }

    const steps = lesson.json.steps ?? [];
    const shown = new Set([
      ...(lesson.md ? collectMdRefNames(lesson.md) : []),
      ...[...JSON.stringify(steps).matchAll(/\(ref:([^)\s]+)\)/g)].map((m) => m[1]),
      ...steps.map((s) => s.evidence?.ref),
      ...steps.flatMap((s) => (s.interaction ? interactionRefNames(s.interaction.type, s.interaction.data) : [])),
    ]);
    for (const name of Object.keys(refs)) {
      if (!shown.has(name)) {
        add('warn', 'ref-unused', file, `Ref "${name}" is never shown to the learner`, { lesson: lesson.id });
      }
    }

    if (steps.length === 0) {
      add('block', 'no-practice', file, 'Lesson has no practice steps', { lesson: lesson.id });
    }

    const stepIds = new Set();
    const usedInteractions = new Set();
    for (const step of steps) {
      if (stepIds.has(step.id)) {
        add('block', 'step-duplicate', file, `Duplicate step id "${step.id}"`, { lesson: lesson.id, step: step.id });
      }
      stepIds.add(step.id);

      const graded = step.selfCheck || step.evidence || step.interaction;
      if (!graded) {
        add('block', 'step-ungraded', file, `Step "${step.id}" has no selfCheck, evidence, or interaction`, {
          lesson: lesson.id,
          step: step.id,
        });
      }

      for (const { name } of parseRefLinks(step.prompt ?? '')) {
        checkRefDefined(lesson, name, file, step.id, add);
      }
      if (step.prompt) {
        for (const term of findBoldTerms(step.prompt)) {
          if (!glossarySet.has(term.toLowerCase())) {
            add('warn', 'term-undefined', file, `Term "${term}" is not in glossary.json`, { lesson: lesson.id, step: step.id });
          }
        }
        for (const { words, preview } of findLongSentences(step.prompt)) {
          add('warn', 'long-sentence', file, `Sentence has ${words} words (over 30): "${preview}…"`, {
            lesson: lesson.id,
            step: step.id,
          });
        }
      }

      if (step.evidence?.kind === 'click-line' && step.evidence.ref) {
        checkRefDefined(lesson, step.evidence.ref, file, step.id, add);
      }

      if (step.interaction) {
        usedInteractions.add(step.interaction.type);
        const names = interactionRefNames(step.interaction.type, step.interaction.data);
        if (step.interaction.type === 'bug-hunt') {
          const { symptom, hints = [] } = step.interaction.data;
          for (const text of [symptom, ...hints]) {
            for (const { name } of parseRefLinks(text)) names.push(name);
          }
        }
        for (const name of names) checkRefDefined(lesson, name, file, step.id, add);

        checkInteractionData(step.interaction.type, step.interaction.data, layerIds, refs, (msg) => {
          add('block', 'interaction', file, msg, { lesson: lesson.id, step: step.id });
        });

        if (step.interaction.type === 'pr-review') {
          for (const op of step.interaction.data.patch ?? []) {
            if (op.lines) {
              const secret = scanLinesForSecret(op.lines);
              if (secret) {
                add('block', 'secret', file, `pr-review patch: ${secret.message}`, { lesson: lesson.id, step: step.id });
              }
            }
          }
        }
      }

      checkLineRanges(step, refs, (msg) => {
        add('block', 'line-range', file, msg, { lesson: lesson.id, step: step.id });
      });
    }

    const meta = lessonMeta.get(lesson.id);
    if (meta?.interactions) {
      const declared = [...meta.interactions].sort();
      const actual = [...usedInteractions].sort();
      if (declared.join(',') !== actual.join(',')) {
        add(
          'warn',
          'interactions-mismatch',
          'course.json',
          `Lesson "${lesson.id}" interactions ${JSON.stringify(declared)} does not match steps ${JSON.stringify(actual)}`,
          { lesson: lesson.id },
        );
      }
    }
  }

  const introduced = new Set();
  const inCourseOrder = [...lessonMeta.keys(), ...[...folder.lessons.keys()].filter((id) => !lessonMeta.has(id))];
  for (const id of inCourseOrder) {
    const lesson = folder.lessons.get(id);
    if (!lesson) continue;
    const texts = [lesson.md ?? ''];
    for (const step of lesson.json?.steps ?? []) {
      texts.push(step.prompt ?? '');
      if (step.interaction?.type === 'bug-hunt') {
        texts.push(step.interaction.data?.symptom ?? '', ...(step.interaction.data?.hints ?? []));
      }
    }
    const { introduces, mentions } = glossaryUsage(folder.glossary, texts.join('\n\n'));
    for (const term of introduces) introduced.add(term);
    for (const term of mentions) {
      if (!introduced.has(term)) {
        add(
          'warn',
          'term-unintroduced',
          lesson.mdPath ?? lesson.jsonPath,
          `Glossary term "${term}" is used before any lesson introduces it as **${term}**`,
          { lesson: id },
        );
      }
    }
  }

  if (folder.map?.layers) {
    for (const layer of folder.map.layers) {
      if (!layerTaughtByRefs(layer, allRefPaths)) {
        add('warn', 'layer-untaught', 'map.json', `Layer "${layer.id}" is not taught by any lesson Ref`);
      }
    }
  }

  findings.sort(
    (a, b) =>
      ORDER[a.severity] - ORDER[b.severity] ||
      a.file.localeCompare(b.file) ||
      (a.lesson ?? '').localeCompare(b.lesson ?? '') ||
      (a.step ?? '').localeCompare(b.step ?? '') ||
      a.rule.localeCompare(b.rule) ||
      a.message.localeCompare(b.message),
  );
  const counts = {
    block: findings.filter((f) => f.severity === 'block').length,
    warn: findings.filter((f) => f.severity === 'warn').length,
  };
  return { ok: counts.block === 0, repo: { path: repo, commit: head }, counts, findings };
}

function checkRefDefined(lesson, name, file, step, add) {
  const refs = lesson.json?.refs ?? {};
  if (!(name in refs)) {
    add('block', 'ref-undefined', file, `Ref "${name}" is cited but not defined in refs`, {
      lesson: lesson.id,
      ...(step ? { step } : {}),
    });
  }
}

export function formatReport(report) {
  const lines = report.findings.map((f) => {
    const loc = f.step ? ` [${f.step}]` : f.lesson ? ` (${f.lesson})` : '';
    return `${f.severity.toUpperCase().padEnd(5)} ${f.file}${loc}  ${f.message}  (${f.rule})`;
  });
  lines.push(
    `${report.ok ? 'PASS' : 'FAIL'}: ${report.counts.block} blocking, ${report.counts.warn} warning${report.counts.warn === 1 ? '' : 's'}`,
  );
  return lines.join('\n');
}