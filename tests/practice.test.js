import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, cp, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { check } from '../cli/lib/check.js';
import { build } from '../cli/lib/build.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const CONTROL = path.join(ROOT, 'examples/practice-control-course');
const REPO = path.join(ROOT, 'examples/sample-repo');

async function lesson() {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'rl-hunts-'));
  await cp(CONTROL, dir, { recursive: true });
  const file = path.join(dir, 'lessons/ada-409.json');
  const lesson = JSON.parse(await readFile(file, 'utf8'));
  lesson.steps.push({ ...lesson.steps[0], id: 'second' });
  await writeFile(file, JSON.stringify(lesson));
  assert.equal((await check(dir, { repo: REPO })).ok, true);
  const out = await mkdtemp(path.join(os.tmpdir(), 'rl-bug-js-'));
  assert.equal((await build(dir, { repo: REPO, out })).ok, true);
  const dom = await JSDOM.fromFile(path.join(out, 'lessons/ada-409.html'), { runScripts: 'dangerously', resources: 'usable' });
  await new Promise(resolve => dom.window.addEventListener('load', resolve));
  return dom.window;
}

test('Practice-first hunts keep independent selections and review never becomes a success', async () => {
  const window = await lesson();
  const [first, second] = window.document.querySelectorAll('.interaction-bug-hunt');
  const radio = first.querySelector('input');
  radio.click();
  second.querySelector('input').click();
  assert.equal(radio.checked, true);
  first.querySelector('.bug-reveal-btn').click();
  first.querySelector('input[value="active-loans:22"]').click();
  first.querySelector('.bug-check').click();
  assert.equal(window.RepolearnStorage.getProgress()['ada-409'].steps['hunt-the-bug'].status, 'review');
  window.close();
});

test('wrong choice then retry retains the first submission and help history', async () => {
  const window = await lesson();
  const el = window.document.querySelector('.interaction-bug-hunt');
  const wrong = el.querySelector('input[value="checkout-guards:25"]');
  wrong.click();
  el.querySelector('.bug-check').click();
  let progress = window.RepolearnStorage.getProgress()['ada-409'].steps['hunt-the-bug'].status;
  assert.equal(progress, 'redo');
  assert.match(el.querySelector('.try-again').textContent, /three active loans/i);
  assert.doesNotMatch(el.querySelector('.try-again').textContent, /count it receives/);
  const right = el.querySelector('input[value="active-loans:22"]');
  right.click();
  el.querySelector('.bug-check').click();
  progress = window.RepolearnStorage.getProgress()['ada-409'].steps['hunt-the-bug'].status;
  assert.equal(progress, 'correct_retry');
  el.querySelector('.bug-reveal-btn').click();
  const state = window.RepolearnStorage.getStepState('ada-409', 'hunt-the-bug');
  assert.equal(state.firstSubmission, wrong.value);
  assert.equal(state.success, 'correct_retry');
  window.close();
});

test('closing a hint before success does not erase the help used', async () => {
  const window = await lesson();
  const hunt = window.document.querySelector('.interaction-bug-hunt');
  const hint = hunt.querySelector('details');
  const opened = new Promise(resolve => hint.addEventListener('toggle', resolve, { once: true }));
  hint.querySelector('summary').click();
  await opened;
  hint.querySelector('summary').click();
  hunt.querySelector('input[value="active-loans:22"]').click();
  hunt.querySelector('.bug-check').click();
  assert.equal(window.RepolearnStorage.getStepState('ada-409', 'hunt-the-bug').success, 'correct_hinted');
  window.close();
});