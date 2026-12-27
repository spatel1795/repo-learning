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
      var st = saved[id] && saved[id].status;
      return st === 'correct' || st === 'correct_retry' || st === 'correct_hinted' || st === 'done';
    }).length;
  }

  var total = 0;
  var done = 0;
  var started = 0;
  data.lessons.forEach(function (lesson) {
    var good = doneIn(lesson);
    total += lesson.steps.length;
    done += good;
    var badge = document.querySelector('.lesson-progress[data-lesson-id="' + lesson.id + '"]');
    var steps = progress[lesson.id]?.steps;
    var ongoing = lesson.steps.filter(function (id) {
      return ['partial', 'redo', 'review'].includes(steps?.[id]?.status);
    });
    started += ongoing.length;
    if (badge && (good || ongoing.length)) {
      badge.textContent = good + ' of ' + lesson.steps.length + ' steps done';
      if (ongoing.length) badge.textContent += ' · ' + ongoing.length + ' in progress or review';
    }
  });

  document.getElementById('results-summary').textContent =
    done === 0 && started === 0
      ? 'Complete practice steps in the lessons to see your results here.'
      : done + ' of ' + total + ' practice steps complete.' + (started ? ' ' + started + ' in progress or review.' : '');
});
