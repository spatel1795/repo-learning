import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(import.meta.dirname, '..');
const STORAGE_SRC = path.join(ROOT, 'runtime/shell/storage.js');

function memoryLocalStorage() {
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

function serde(value) {
  return JSON.parse(JSON.stringify(value));
}

async function loadStorage(html, options = {}) {
  const dom = new JSDOM(html, {
    url: options.url ?? 'https://example.test/course/lessons/welcome.html',
    runScripts: 'outside-only',
  });
  if (options.denyStorage) {
    const blocked = {
      getItem() {
        return null;
      },
      setItem() {
        throw new DOMException('blocked', 'SecurityError');
      },
      removeItem() {},
    };
    Object.defineProperty(dom.window, 'localStorage', { value: blocked, configurable: true });
  } else {
    Object.defineProperty(dom.window, 'localStorage', { value: options.storage ?? memoryLocalStorage(), configurable: true });
  }
  dom.window.eval(await readFile(STORAGE_SRC, 'utf8'));
  return dom.window.RepolearnStorage;
}

test('storage modes: full on https, isolated on file, denied when blocked', async () => {
  const httpsStore = await loadStorage('<html data-course-id="c"></html>', {
    url: 'https://example.test/index.html',
  });
  assert.equal(httpsStore.storageMode(), 'full');
  assert.equal(httpsStore.needsStorageNotice(), false);

  const fileStore = await loadStorage('<html data-course-id="c"></html>', {
    url: 'file:///tmp/course/index.html',
  });
  assert.equal(fileStore.storageMode(), 'isolated');
  assert.equal(fileStore.needsStorageNotice(), true);
  assert.match(fileStore.storageWarningMessage(), /Opened from disk/);

  const deniedStore = await loadStorage('<html data-course-id="c"></html>', { denyStorage: true });
  assert.equal(deniedStore.storageMode(), 'denied');
  assert.match(deniedStore.storageWarningMessage(), /blocked saving/);
});

test('shared browser storage isolates notes, answers, progress, resume and backups', async () => {
  const storage = memoryLocalStorage();
  const a = await loadStorage('<html data-course-id="course-alpha"></html>', { storage });
  const b = await loadStorage('<html data-course-id="course-beta"></html>', { storage });
  a.setNotes('lesson', 'mine');
  a.setStepState('lesson', 'hunt', { selection: 'a' });
  a.setStepResult('lesson', 'hunt', 'partial');
  a.setResume('lesson', 'inspect');
  assert.deepEqual(serde(b.exportBackup().data), {});
  b.setNotes('lesson', 'theirs');
  const beforeA = serde(a.exportBackup());
  const beforeB = serde(b.exportBackup());
  assert.throws(() => b.importBackup(beforeA), /different course/);
  assert.deepEqual(serde(a.exportBackup()), beforeA);
  assert.deepEqual(serde(b.exportBackup()), beforeB);
});

test('quota exhaustion after a successful write preserves old and new work for export', async () => {
  const storage = memoryLocalStorage();
  const store = await loadStorage('<html data-course-id="c"></html>', { storage });
  store.setNotes('first', 'existing');
  storage.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
  store.setNotes('second', 'unsaved');
  assert.equal(store.storageMode(), 'denied');
  assert.deepEqual(serde(store.exportBackup().data.notes), { first: 'existing', second: 'unsaved' });
});

test('wrong-course backup import is rejected without changing state', async () => {
  const store = await loadStorage('<html data-course-id="course-alpha"></html>');
  store.setStepState('lesson-a', 'step-1', { note: 'mine' });
  const before = store.getStepState('lesson-a', 'step-1');
  assert.throws(
    () =>
      store.importBackup({
        courseId: 'course-beta',
        version: 1,
        data: { stepState: { 'lesson-a': { 'step-1': { note: 'theirs' } } } },
      }),
    /different course/,
  );
  assert.equal(
    JSON.stringify(serde(store.getStepState('lesson-a', 'step-1'))),
    JSON.stringify(serde(before)),
  );
});

test('denied storage keeps session data and export/import round-trip', async () => {
  const store = await loadStorage('<html data-course-id="denied-course"></html>', {
    denyStorage: true,
  });
  store.setStepState('l1', 's1', { choice: 'x' });
  assert.equal(JSON.stringify(serde(store.getStepState('l1', 's1'))), JSON.stringify({ choice: 'x' }));
  const backup = serde(store.exportBackup());
  assert.equal(backup.courseId, 'denied-course');
  assert.equal(
    JSON.stringify(backup.data.stepState),
    JSON.stringify({ l1: { s1: { choice: 'x' } } }),
  );

  store.setStepState('l1', 's1', { choice: 'cleared' });
  store.importBackup(backup);
  assert.equal(JSON.stringify(serde(store.getStepState('l1', 's1'))), JSON.stringify({ choice: 'x' }));
});

test('resume focus id is persisted and included in backup', async () => {
  const store = await loadStorage('<html data-course-id="resume-course"></html>');
  assert.equal(store.getResume('ada-409'), '');
  store.setResume('ada-409', 'bug-check');
  assert.equal(store.getResume('ada-409'), 'bug-check');
  const backup = serde(store.exportBackup());
  assert.equal(backup.data.resume['ada-409'], 'bug-check');

  store.setResume('ada-409', 'cleared');
  store.importBackup(backup);
  assert.equal(store.getResume('ada-409'), 'bug-check');
});