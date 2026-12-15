/* global RepolearnStorage */
(function () {
  function normalizePath(p) {
    return p.trim().replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+/g, '/').toLowerCase();
  }

  function mountAll(lessonId, answers) {
    document.querySelectorAll('.evidence').forEach(function (el) {
      var stepId = el.getAttribute('data-step-id');
      var answer = answers[stepId];
      if (!answer) return;
      var report = function (ok) {
        var fb = el.querySelector('.step-feedback');
        fb.querySelector('.ok').hidden = !ok;
        fb.querySelector('.explanation').hidden = !ok;
        fb.querySelector('.try-again').hidden = ok;
        RepolearnStorage.setStepResult(lessonId, stepId, ok ? 'correct' : 'redo');
      };
      if (answer.kind === 'click-line') wireClickLine(el, answer, report);
      else if (answer.kind === 'order') wireOrder(el, answer, report);
      else wireFindFile(el, answer, report);
    });
  }

  function wireClickLine(el, answer, report) {
    el.querySelectorAll('.line-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        report(Number(btn.getAttribute('data-line')) === answer.line);
      });
    });
  }

  function wireOrder(el, answer, report) {
    var list = el.querySelector('.order-list');
    list.addEventListener('click', function (ev) {
      var btn = ev.target.closest('button');
      if (!btn) return;
      var li = btn.closest('li');
      if (btn.classList.contains('move-up') && li.previousElementSibling) {
        list.insertBefore(li, li.previousElementSibling);
      } else if (btn.classList.contains('move-down') && li.nextElementSibling) {
        list.insertBefore(li.nextElementSibling, li);
      }
      // Moving a node can drop focus; keep keyboard users on the button they pressed.
      btn.focus();
    });
    el.querySelector('.check-answer').addEventListener('click', function () {
      var got = Array.prototype.map.call(list.querySelectorAll('.order-text'), function (span) {
        return span.textContent;
      });
      report(
        got.length === answer.items.length &&
          got.every(function (text, i) {
            return text === answer.items[i];
          }),
      );
    });
  }

  function wireFindFile(el, answer, report) {
    var input = el.querySelector('.path-input');
    var check = function () {
      report(normalizePath(input.value) === normalizePath(answer.path));
    };
    el.querySelector('.check-answer').addEventListener('click', check);
    input.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') check();
    });
  }

  window.RepolearnEvidence = { mountAll: mountAll };
})();
