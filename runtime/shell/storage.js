/* exported RepolearnStorage */
(function () {
  function courseId() {
    return document.documentElement.getAttribute('data-course-id') || 'course';
  }

  function ns(suffix) {
    return 'repolearn:' + courseId() + ':' + suffix;
  }

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (_e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  window.RepolearnStorage = {
    courseId: courseId,
    getTheme: function () {
      return localStorage.getItem(ns('theme'));
    },
    setTheme: function (value) {
      if (value) localStorage.setItem(ns('theme'), value);
      else localStorage.removeItem(ns('theme'));
    },
    getTextSize: function () {
      return localStorage.getItem(ns('textSize')) || 'md';
    },
    setTextSize: function (value) {
      localStorage.setItem(ns('textSize'), value);
    },
    getBeeline: function () {
      return localStorage.getItem(ns('beeline')) === '1';
    },
    setBeeline: function (on) {
      localStorage.setItem(ns('beeline'), on ? '1' : '0');
    },
    getProgress: function () {
      return readJson(ns('progress'), {});
    },
    setStepResult: function (lessonId, stepId, status) {
      var progress = readJson(ns('progress'), {});
      if (!progress[lessonId]) progress[lessonId] = { steps: {} };
      if (!progress[lessonId].steps) progress[lessonId].steps = {};
      progress[lessonId].steps[stepId] = { status: status };
      writeJson(ns('progress'), progress);
    },
    getSelfCheckAnswer: function (lessonId, stepId) {
      var data = readJson(ns('selfcheck'), {});
      return (data[lessonId] && data[lessonId][stepId]) || '';
    },
    setSelfCheckAnswer: function (lessonId, stepId, text) {
      var data = readJson(ns('selfcheck'), {});
      if (!data[lessonId]) data[lessonId] = {};
      data[lessonId][stepId] = text;
      writeJson(ns('selfcheck'), data);
    },
    getSelfCheckChecked: function (lessonId, stepId) {
      var data = readJson(ns('checklist'), {});
      return (data[lessonId] && data[lessonId][stepId]) || [];
    },
    setSelfCheckChecked: function (lessonId, stepId, indices) {
      var data = readJson(ns('checklist'), {});
      if (!data[lessonId]) data[lessonId] = {};
      data[lessonId][stepId] = indices;
      writeJson(ns('checklist'), data);
    },
    getNotes: function (lessonId) {
      var data = readJson(ns('notes'), {});
      return data[lessonId] || '';
    },
    setNotes: function (lessonId, text) {
      var data = readJson(ns('notes'), {});
      data[lessonId] = text;
      writeJson(ns('notes'), data);
    },
    getHighlights: function (lessonId) {
      var data = readJson(ns('highlights'), {});
      return data[lessonId] || [];
    },
    setHighlights: function (lessonId, list) {
      var data = readJson(ns('highlights'), {});
      data[lessonId] = list;
      writeJson(ns('highlights'), data);
    },
    exportBackup: function () {
      var suffixes = ['theme', 'textSize', 'beeline', 'progress', 'selfcheck', 'checklist', 'notes', 'highlights'];
      var out = { courseId: courseId(), version: 1, data: {} };
      suffixes.forEach(function (s) {
        var raw = localStorage.getItem(ns(s));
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
        localStorage.setItem(ns(s), typeof v === 'string' ? v : JSON.stringify(v));
      });
    },
  };
})();