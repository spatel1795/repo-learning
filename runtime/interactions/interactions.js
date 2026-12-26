/* global RepolearnStorage, RepolearnBugHunt */
(function () {
  function mountAll(lessonId, answers) {
    document.querySelectorAll('.interaction').forEach(function (el) {
      var stepId = el.getAttribute('data-step-id');
      if (!stepId) return;

      if (el.classList.contains('interaction-bug-hunt')) {
        RepolearnBugHunt.mount(el, lessonId, stepId, answers[stepId]);
        return;
      }

      var details = el.querySelector('.answer-key');
      if (!details) return;
      details.addEventListener('toggle', function () {
        if (details.open) {
          RepolearnStorage.setStepResult(lessonId, stepId, 'done');
        }
      });
    });
  }

  window.RepolearnInteractions = { mountAll: mountAll };
})();