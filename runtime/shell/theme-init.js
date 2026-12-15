(function () {
  var root = document.documentElement;
  var courseId = root.getAttribute('data-course-id') || 'course';
  var key = 'repolearn:' + courseId + ':theme';
  var stored;
  try {
    stored = localStorage.getItem(key);
  } catch (_e) {
    stored = null;
  }
  if (stored === 'light' || stored === 'dark') {
    root.setAttribute('data-theme', stored);
  } else {
    root.removeAttribute('data-theme');
  }
  var sizeKey = 'repolearn:' + courseId + ':textSize';
  var size;
  try {
    size = localStorage.getItem(sizeKey);
  } catch (_e2) {
    size = null;
  }
  if (size === 'sm' || size === 'md' || size === 'lg') {
    root.setAttribute('data-text-size', size);
  }
})();