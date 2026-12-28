/* global RepolearnStorage */
(function () {
  function mount(el, lessonId, stepId, answer) {
    var state = RepolearnStorage.getStepState(lessonId, stepId) || {};
    var hints = el.querySelectorAll('.bug-hint');
    var reveal = el.querySelector('.bug-reveal-btn');
    var ok = el.querySelector('.ok');
    var retry = el.querySelector('.try-again');

    function save() {
      RepolearnStorage.setStepState(lessonId, stepId, state);
      var status = state.success || (state.revealed ? 'review' : state.firstSubmission ? 'redo' : 'partial');
      RepolearnStorage.setStepResult(lessonId, stepId, status);
    }

    function feedback() {
      ok.hidden = state.feedback !== 'correct';
      retry.hidden = !state.feedback || !ok.hidden;
      if (!retry.hidden) retry.textContent = state.feedback;
      ok.textContent = state.revealed && !state.success ? 'Matches the answer key (review only).' : 'Correct.';
      reveal.setAttribute('aria-expanded', String(!!state.revealed));
      el.querySelector('.bug-answer-key').hidden = !state.revealed;
    }

    var resume = RepolearnStorage.getResume(lessonId);
    el.querySelectorAll('input, button, summary').forEach(function (control, i) {
      control.id = 'hunt-' + stepId + '-' + i;
      function remember() {
        RepolearnStorage.setResume(lessonId, control.id);
      }
      control.addEventListener('focus', remember);
      control.addEventListener('click', function () {
        if (document.activeElement !== control) remember();
      });
    });
    el.querySelectorAll('input[type=radio]').forEach(function (radio) {
      radio.checked = state.selection === radio.value;
      radio.addEventListener('change', function () {
        state.selection = radio.value;
        state.feedback = null;
        feedback();
        save();
      });
    });
    hints.forEach(function (hint, i) {
      hint.open = !!state.hintsOpen?.[i];
      hint.addEventListener('toggle', function () {
        state.hintsOpen ??= [];
        state.hintsOpen[i] = hint.open;
        if (hint.open && !state.success) state.usedHint = true;
        save();
      });
    });
    reveal.addEventListener('click', function () {
      state.revealed = true;
      feedback();
      save();
    });
    el.querySelector('.bug-check').addEventListener('click', function () {
      var candidate = answer.candidates.find(function (c) { return c.key === state.selection; });
      if (!candidate) {
        state.feedback = 'Choose a candidate line, then check your answer.';
      } else {
        state.firstSubmission ??= state.selection;
        if (state.selection === answer.rootKey) {
          state.feedback = 'correct';
          if (!state.revealed && !state.success) {
            var retried = state.firstSubmission !== answer.rootKey;
            state.success = state.usedHint ? 'correct_hinted' : retried ? 'correct_retry' : 'correct';
          }
        } else {
          state.feedback = candidate.nudge || 'Trace the inputs to this line. Is the value already wrong when it arrives?';
        }
      }
      feedback();
      save();
    });
    feedback();
    var target = document.getElementById(resume);
    if (target && el.contains(target) && !location.hash) target.focus();
  }

  window.RepolearnBugHunt = { mount: mount };
})();