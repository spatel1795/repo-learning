/* global RepolearnStorage */
(function () {
  function mountAll(lessonId) {
    document.querySelectorAll('.interaction').forEach(function (el) {
      var stepId = el.getAttribute('data-step-id');
      if (!stepId) return;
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