/* exported RepolearnStorage */
(function () {
  function courseId() {
    return document.documentElement.getAttribute('data-course-id') || 'course';
  }

  function ns(suffix) {
    return 'repolearn:' + courseId() + ':' + suffix;
  }

  var storageMode = null;

  function probeStorage() {
    if (storageMode != null) return storageMode;
    try {
      var key = ns('__probe');
      localStorage.setItem(key, '1');
      localStorage.removeItem(key);
      storageMode =
        typeof location !== 'undefined' && location.protocol === 'file:' ? 'isolated' : 'full';
    } catch (_e) {
      storageMode = 'denied';
    }
    return storageMode;
  }

  var unsaved = new Map();

  function readRaw(key) {
    if (unsaved.has(key)) return unsaved.get(key);
    try {
      return localStorage.getItem(key);
    } catch (_e) {
      return null;
    }
  }

  function writeRaw(key, raw) {
    if (probeStorage() !== 'denied') {
      try {
        if (raw === null) localStorage.removeItem(key);
        else localStorage.setItem(key, raw);
        return;
      } catch (_e) {
        storageMode = 'denied';
        window.dispatchEvent(new Event('storage-unavailable'));
      }
    }
    unsaved.set(key, raw);
  }

  function storageWarningMessage() {
    var mode = probeStorage();
    if (mode === 'denied') {
      return 'This browser blocked saving progress on this page. Export a backup before you leave (it includes this tab’s work), or allow storage for offline file pages.';
    }
    if (mode === 'isolated') {
      return 'Opened from disk: progress may not carry between course pages. Export a backup before switching lessons or opening home, then import on the next page.';
    }
    return '';
  }

  function readJsonSafe(key, fallback) {
    try {
      return JSON.parse(readRaw(key)) ?? fallback;
    } catch (_e) {
      return fallback;
    }
  }

  function writeJsonSafe(key, value) {
    writeRaw(key, JSON.stringify(value));
  }

  window.RepolearnStorage = {
    courseId: courseId,
    storageMode: probeStorage,
    needsStorageNotice: function () {
      return probeStorage() !== 'full';
    },
    storageWarningMessage: storageWarningMessage,
    getTheme: function () {
      return readRaw(ns('theme'));
    },
    setTheme: function (value) {
      writeRaw(ns('theme'), value);
    },
    getTextSize: function () {
      return readRaw(ns('textSize')) || 'md';
    },
    setTextSize: function (value) {
      writeRaw(ns('textSize'), value);
    },
    getBeeline: function () {
      return readRaw(ns('beeline')) === '1';
    },
    setBeeline: function (on) {
      writeRaw(ns('beeline'), on ? '1' : '0');
    },
    getProgress: function () {
      return readJsonSafe(ns('progress'), {});
    },
    setStepResult: function (lessonId, stepId, status) {
      var progress = readJsonSafe(ns('progress'), {});
      if (!progress[lessonId]) progress[lessonId] = { steps: {} };
      if (!progress[lessonId].steps) progress[lessonId].steps = {};
      var prev = progress[lessonId].steps[stepId] || {};
      progress[lessonId].steps[stepId] = Object.assign({}, prev, { status: status });
      writeJsonSafe(ns('progress'), progress);
    },
    getStepState: function (lessonId, stepId) {
      var data = readJsonSafe(ns('stepState'), {});
      return (data[lessonId] && data[lessonId][stepId]) || null;
    },
    setStepState: function (lessonId, stepId, state) {
      var data = readJsonSafe(ns('stepState'), {});
      if (!data[lessonId]) data[lessonId] = {};
      data[lessonId][stepId] = state;
      writeJsonSafe(ns('stepState'), data);
    },
    getSelfCheckAnswer: function (lessonId, stepId) {
      var data = readJsonSafe(ns('selfcheck'), {});
      return (data[lessonId] && data[lessonId][stepId]) || '';
    },
    setSelfCheckAnswer: function (lessonId, stepId, text) {
      var data = readJsonSafe(ns('selfcheck'), {});
      if (!data[lessonId]) data[lessonId] = {};
      data[lessonId][stepId] = text;
      writeJsonSafe(ns('selfcheck'), data);
    },
    getSelfCheckChecked: function (lessonId, stepId) {
      var data = readJsonSafe(ns('checklist'), {});
      return (data[lessonId] && data[lessonId][stepId]) || [];
    },
    setSelfCheckChecked: function (lessonId, stepId, indices) {
      var data = readJsonSafe(ns('checklist'), {});
      if (!data[lessonId]) data[lessonId] = {};
      data[lessonId][stepId] = indices;
      writeJsonSafe(ns('checklist'), data);
    },
    getNotes: function (lessonId) {
      var data = readJsonSafe(ns('notes'), {});
      return data[lessonId] || '';
    },
    setNotes: function (lessonId, text) {
      var data = readJsonSafe(ns('notes'), {});
      data[lessonId] = text;
      writeJsonSafe(ns('notes'), data);
    },
    getHighlights: function (lessonId) {
      var data = readJsonSafe(ns('highlights'), {});
      return data[lessonId] || [];
    },
    setHighlights: function (lessonId, list) {
      var data = readJsonSafe(ns('highlights'), {});
      data[lessonId] = list;
      writeJsonSafe(ns('highlights'), data);
    },
    getResume: function (lessonId) {
      var data = readJsonSafe(ns('resume'), {});
      return data[lessonId] || '';
    },
    setResume: function (lessonId, controlId) {
      var data = readJsonSafe(ns('resume'), {});
      data[lessonId] = controlId;
      writeJsonSafe(ns('resume'), data);
    },
    exportBackup: function () {
      var suffixes = [
        'theme',
        'textSize',
        'beeline',
        'progress',
        'stepState',
        'selfcheck',
        'checklist',
        'notes',
        'highlights',
        'resume',
      ];
      var out = { courseId: courseId(), version: 1, data: {} };
      suffixes.forEach(function (s) {
        var raw = readRaw(ns(s));
        if (raw == null) return;
        try {
          out.data[s] = JSON.parse(raw);
        } catch (_e) {
          out.data[s] = raw;
        }
      });
      return out;
    },
    importBackup: function (payload) {
      if (!payload || payload.courseId !== courseId()) {
        throw new Error('Backup is for a different course.');
      }
      var data = payload.data || {};
      Object.keys(data).forEach(function (s) {
        var v = data[s];
        writeRaw(ns(s), typeof v === 'string' ? v : JSON.stringify(v));
      });
    },
  };
})();