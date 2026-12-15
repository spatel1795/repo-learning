/* global RepolearnShell, RepolearnStorage */
document.addEventListener('DOMContentLoaded', function () {
  RepolearnShell.mountTools();
  var data = RepolearnShell.pageData();
  if (!data || data.kind !== 'index') return;

  // Counted against the steps the course has now, so results for removed steps don't count.
  var progress = RepolearnStorage.getProgress();
  function doneIn(lesson) {
    var saved = (progress[lesson.id] && progress[lesson.id].steps) || {};
    return lesson.steps.filter(function (id) {
      return saved[id] && (saved[id].status === 'correct' || saved[id].status === 'done');
    }).length;
  }

  var total = 0;
  var done = 0;
  data.lessons.forEach(function (lesson) {
    var good = doneIn(lesson);
    total += lesson.steps.length;
    done += good;
    var badge = document.querySelector('.lesson-progress[data-lesson-id="' + lesson.id + '"]');
    if (badge && good) badge.textContent = good + ' of ' + lesson.steps.length + ' steps done';
  });

  document.getElementById('results-summary').textContent =
    done === 0
      ? 'Complete practice steps in the lessons to see your results here.'
      : done + ' of ' + total + ' practice steps complete.';
});
