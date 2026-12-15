/* global RepolearnStorage */
(function () {
  function mountAll(lessonId) {
    document.querySelectorAll('.self-check').forEach(function (el) {
      mountOne(el, lessonId, el.getAttribute('data-step-id'));
    });
  }

  function mountOne(el, lessonId, stepId) {
    var area = el.querySelector('.self-answer');
    area.value = RepolearnStorage.getSelfCheckAnswer(lessonId, stepId);
    area.addEventListener('input', function () {
      RepolearnStorage.setSelfCheckAnswer(lessonId, stepId, area.value);
    });

    var reveal = el.querySelector('.reveal-btn');
    reveal.addEventListener('click', function () {
      el.querySelector('.expert-answer').hidden = false;
      reveal.setAttribute('aria-expanded', 'true');
    });

    var boxes = Array.prototype.slice.call(el.querySelectorAll('.checklist input[type=checkbox]'));
    var saved = RepolearnStorage.getSelfCheckChecked(lessonId, stepId);
    boxes.forEach(function (box, i) {
      box.checked = saved.indexOf(i) !== -1;
      box.addEventListener('change', sync);
    });
    el.querySelector('.step-feedback .ok').hidden = !boxes.every(isChecked);

    function sync() {
      var indices = [];
      boxes.forEach(function (box, i) {
        if (box.checked) indices.push(i);
      });
      RepolearnStorage.setSelfCheckChecked(lessonId, stepId, indices);
      var all = indices.length === boxes.length;
      el.querySelector('.step-feedback .ok').hidden = !all;
      if (all) RepolearnStorage.setStepResult(lessonId, stepId, 'correct');
      else if (indices.length) RepolearnStorage.setStepResult(lessonId, stepId, 'redo');
    }
  }

  function isChecked(box) {
    return box.checked;
  }

  window.RepolearnSelfCheck = { mountAll: mountAll };
})();
