/* global RepolearnStorage */
(function () {
  var reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function pageData() {
    var el = document.getElementById('page-data');
    if (!el) return null;
    try {
      return JSON.parse(el.textContent);
    } catch (_e) {
      return null;
    }
  }

  function applyTheme(value) {
    var root = document.documentElement;
    if (value === 'light' || value === 'dark') {
      root.setAttribute('data-theme', value);
      RepolearnStorage.setTheme(value);
    } else {
      root.removeAttribute('data-theme');
      RepolearnStorage.setTheme(null);
    }
    if (beelineOn) paintBeeline();
  }

  function applyTextSize(value) {
    document.documentElement.setAttribute('data-text-size', value);
    RepolearnStorage.setTextSize(value);
    if (beelineOn) paintBeeline();
  }

  // BeeLine: each rendered line fades from the text colour to an accent and the next line
  // fades back from that same accent, so the eye can follow the colour to the next line.
  var BEELINE_TARGETS = '.md p, .md li, .step-prompt p';
  var beelineOn = false;
  var beelineTimer = null;

  function applyBeeline(on) {
    beelineOn = on;
    document.body.classList.toggle('beeline-on', on);
    RepolearnStorage.setBeeline(on);
    if (on) paintBeeline();
    else clearBeeline();
  }

  function wrapWords(el) {
    if (el.hasAttribute('data-beeline')) return;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      if (!node.nodeValue.trim() || node.parentElement.closest('code')) return;
      var frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
          return;
        }
        var span = document.createElement('span');
        span.className = 'bl-word';
        span.textContent = part;
        frag.appendChild(span);
      });
      node.parentNode.replaceChild(frag, node);
    });
    el.setAttribute('data-beeline', '');
  }

  function cssColor(varName) {
    var probe = document.createElement('span');
    probe.style.color = 'var(' + varName + ')';
    document.body.appendChild(probe);
    var parts = getComputedStyle(probe).color.match(/[\d.]+/g).slice(0, 3).map(Number);
    probe.remove();
    return parts;
  }

  function mix(from, to, t) {
    return 'rgb(' + from.map(function (c, i) {
      return Math.round(c + (to[i] - c) * t);
    }).join(', ') + ')';
  }

  function paintBeeline() {
    var fg = cssColor('--fg');
    var accents = [cssColor('--beeline-a'), cssColor('--beeline-b')];
    document.querySelectorAll(BEELINE_TARGETS).forEach(function (el) {
      wrapWords(el);
      var lines = [];
      var top = null;
      el.querySelectorAll('.bl-word').forEach(function (word) {
        var y = word.getBoundingClientRect().top;
        if (top === null || Math.abs(y - top) > 2) {
          lines.push([]);
          top = y;
        }
        lines[lines.length - 1].push(word);
      });
      lines.forEach(function (words, i) {
        var accent = accents[Math.floor(i / 2) % 2];
        var from = i % 2 === 0 ? fg : accent;
        var to = i % 2 === 0 ? accent : fg;
        words.forEach(function (word, j) {
          word.style.color = mix(from, to, words.length > 1 ? j / (words.length - 1) : 0);
        });
      });
    });
  }

  function clearBeeline() {
    document.querySelectorAll('.bl-word').forEach(function (word) {
      word.style.color = '';
    });
  }

  window.addEventListener('resize', function () {
    if (!beelineOn) return;
    clearTimeout(beelineTimer);
    beelineTimer = setTimeout(paintBeeline, 100);
  });

  function mountTools() {
    var host = document.getElementById('shell-tools');
    if (!host) return;
    host.innerHTML =
      '<fieldset class="tool-group" aria-label="Appearance">' +
      '<label class="tool">Theme <select id="theme-select" aria-label="Theme">' +
      '<option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>' +
      '</select></label>' +
      '<label class="tool">Text <select id="text-size-select" aria-label="Text size">' +
      '<option value="sm">Small</option><option value="md">Medium</option><option value="lg">Large</option>' +
      '</select></label>' +
      '<label class="tool beeline-toggle"><input type="checkbox" id="beeline-toggle" /> BeeLine</label>' +
      '</fieldset>' +
      '<div class="tool-group notes-tools" aria-label="Notes">' +
      '<button type="button" id="export-backup">Export backup</button>' +
      '<label class="tool import-label">Import backup <input type="file" id="import-backup" accept="application/json" /></label>' +
      '</div>';

    var themeSel = document.getElementById('theme-select');
    var stored = RepolearnStorage.getTheme();
    themeSel.value = stored === 'light' || stored === 'dark' ? stored : 'system';
    themeSel.addEventListener('change', function () {
      applyTheme(themeSel.value === 'system' ? null : themeSel.value);
    });

    var sizeSel = document.getElementById('text-size-select');
    sizeSel.value = RepolearnStorage.getTextSize();
    sizeSel.addEventListener('change', function () {
      applyTextSize(sizeSel.value);
    });

    var beeline = document.getElementById('beeline-toggle');
    beeline.checked = RepolearnStorage.getBeeline();
    applyBeeline(beeline.checked);
    beeline.addEventListener('change', function () {
      applyBeeline(beeline.checked);
    });

    document.getElementById('export-backup').addEventListener('click', function () {
      var json = JSON.stringify(RepolearnStorage.exportBackup(), null, 2);
      var a = document.createElement('a');
      a.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(json);
      a.download = 'repolearn-' + RepolearnStorage.courseId() + '-backup.json';
      a.click();
    });

    var warn = document.createElement('p');
    warn.className = 'storage-warn';
    warn.setAttribute('role', 'status');
    host.appendChild(warn);
    function updateWarning() {
      warn.hidden = !RepolearnStorage.needsStorageNotice();
      warn.textContent = RepolearnStorage.storageWarningMessage();
    }
    updateWarning();
    window.addEventListener('storage-unavailable', updateWarning);

    document.getElementById('import-backup').addEventListener('change', function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          if (RepolearnStorage.storageMode() === 'denied') {
            throw new Error('Enable storage or free space and reopen this page before importing. Export current work first.');
          }
          RepolearnStorage.importBackup(JSON.parse(String(reader.result)));
          if (RepolearnStorage.storageMode() === 'denied') {
            throw new Error('Storage filled during import. Keep the backup and retry after freeing space.');
          }
          window.location.reload();
        } catch (err) {
          window.alert(err.message || 'Import failed.');
        }
      };
      reader.readAsText(file);
    });
  }

  var panelReturnFocus = null;

  function openCodePanel(refName, refs, options) {
    var panel = document.getElementById('code-panel');
    var titleEl = document.getElementById('code-panel-title');
    var bodyEl = document.getElementById('code-panel-body');
    if (!panel || !titleEl || !bodyEl) return;
    var ref = refs[refName];
    if (!ref) return;
    options = options || {};
    if (options.returnFocus) panelReturnFocus = options.returnFocus;
    else panelReturnFocus = document.activeElement;
    var question = document.getElementById('code-question');
    var step = panelReturnFocus?.closest('.practice-step');
    question.textContent = step?.querySelector('.step-prompt')?.textContent.trim() || '';
    question.hidden = !question.textContent;
    titleEl.textContent = ref.path;
    bodyEl.textContent = '';
    var markerLine = options.line;
    ref.snippets.forEach(function (s) {
      var line = document.createElement('div');
      line.className = 'code-line';
      if (markerLine != null && s.line === markerLine) line.classList.add('code-line-marker');
      line.setAttribute('data-line', String(s.line));
      var num = document.createElement('span');
      num.className = 'line-num';
      num.textContent = String(s.line);
      var text = document.createElement('code');
      text.textContent = s.text;
      line.appendChild(num);
      line.appendChild(text);
      bodyEl.appendChild(line);
    });
    panel.hidden = false;
    document.body.classList.add('code-panel-open');
    var marked = markerLine != null ? bodyEl.querySelector('.code-line-marker') : null;
    if (marked && !window.RepolearnShell.reducedMotion) {
      marked.scrollIntoView({ block: 'center' });
    }
    bodyEl.focus();
  }

  function closeCodePanel() {
    var panel = document.getElementById('code-panel');
    if (panel) panel.hidden = true;
    document.body.classList.remove('code-panel-open');
    var target = panelReturnFocus;
    panelReturnFocus = null;
    if (target && target.isConnected) target.focus();
  }

  function wireCodePanel(refs) {
    document.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-ref]');
      if (!btn) return;
      ev.preventDefault();
      openCodePanel(btn.dataset.ref, refs, { line: Number(btn.dataset.line), returnFocus: btn });
    });
    var close = document.getElementById('code-panel-close');
    if (close) close.addEventListener('click', closeCodePanel);
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closeCodePanel();
    });
  }

  function mountNotes(lessonId) {
    if (!lessonId) return;
    var article = document.querySelector('.lesson-stages');
    if (!article) return;
    var wrap = document.createElement('section');
    wrap.className = 'lesson-notes';
    wrap.setAttribute('aria-labelledby', 'notes-heading');
    wrap.innerHTML =
      '<h2 id="notes-heading">Your notes</h2>' +
      '<textarea id="lesson-notes" rows="4" aria-label="Notes for this lesson"></textarea>' +
      '<p class="note-hint">Select text in Learn or Wrap up, then click Highlight selection.</p>' +
      '<button type="button" id="add-highlight">Highlight selection</button>' +
      '<ul id="highlight-list" class="highlight-list"></ul>';
    article.appendChild(wrap);
    var ta = document.getElementById('lesson-notes');
    ta.value = RepolearnStorage.getNotes(lessonId);
    ta.addEventListener('input', function () {
      RepolearnStorage.setNotes(lessonId, ta.value);
    });
    renderHighlights(lessonId);
    document.getElementById('add-highlight').addEventListener('click', function () {
      var sel = window.getSelection();
      var text = sel && sel.toString().trim();
      if (!text) return;
      var list = RepolearnStorage.getHighlights(lessonId);
      list.push(text);
      RepolearnStorage.setHighlights(lessonId, list);
      renderHighlights(lessonId);
      sel.removeAllRanges();
    });
  }

  function renderHighlights(lessonId) {
    var ul = document.getElementById('highlight-list');
    if (!ul) return;
    var list = RepolearnStorage.getHighlights(lessonId);
    ul.textContent = '';
    list.forEach(function (text, i) {
      var li = document.createElement('li');
      li.textContent = text;
      var rm = document.createElement('button');
      rm.type = 'button';
      rm.textContent = 'Remove';
      rm.setAttribute('aria-label', 'Remove highlight');
      rm.addEventListener('click', function () {
        var next = RepolearnStorage.getHighlights(lessonId).filter(function (_, j) {
          return j !== i;
        });
        RepolearnStorage.setHighlights(lessonId, next);
        renderHighlights(lessonId);
      });
      li.appendChild(rm);
      ul.appendChild(li);
    });
  }

  window.RepolearnShell = {
    pageData: pageData,
    mountTools: mountTools,
    wireCodePanel: wireCodePanel,
    openCodePanel: openCodePanel,
    mountNotes: mountNotes,
    reducedMotion: reducedMotion,
  };
})();