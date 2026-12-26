import { CONTENT_SECURITY_POLICY } from './csp.js';
import { escapeHtml, escapeJsonForScript } from './escape.js';
import { renderMarkdown } from './markdown.js';
import { parseLessonMarkdown, courseLessons } from '../course-folder.js';
import { renderStepBlock, evidenceAnswer, interactionAnswer } from './steps.js';

const ASSET_SCRIPTS = ['storage.js', 'shell.js', 'self-check.js', 'evidence.js', 'bug-hunt.js', 'interactions.js'];

function headBlock({ title, courseId, assetPrefix, pageScript, data }) {
  const scripts = ASSET_SCRIPTS.map((s) => `  <script src="${assetPrefix}${s}" defer></script>`).join('\n');
  const page = pageScript ? `  <script src="${assetPrefix}${pageScript}" defer></script>\n` : '';
  return `<!DOCTYPE html>
<html lang="en" data-course-id="${escapeHtml(courseId)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="${CONTENT_SECURITY_POLICY}">
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="${assetPrefix}shell.css">
  <script src="${assetPrefix}theme-init.js"></script>
${scripts}${page}  <script type="application/json" id="page-data">${escapeJsonForScript(data)}</script>
</head>`;
}

function shellChrome() {
  return `<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="header-tools" id="shell-tools"></div>
</header>
<div class="layout">
  <main id="main" class="main">
`;

}

function shellChromeEnd(course) {
  const commit = course.repo?.commit;
  return `  </main>
  <aside id="code-panel" class="code-panel" hidden>
    <div class="code-panel-inner">
      <div class="code-panel-head">
        <h2 class="code-panel-title" id="code-panel-title">Source</h2>
        <button type="button" class="code-panel-close" id="code-panel-close" aria-label="Close code panel">×</button>
      </div>
      <p id="code-question" hidden></p>
      <pre class="code-panel-body" id="code-panel-body" tabindex="0"></pre>
    </div>
  </aside>
</div>
<footer class="site-footer">
  ${commit ? `<p class="repo-commit">Written against commit <code>${escapeHtml(commit)}</code></p>` : ''}
  <p class="footer-brand">repolearn</p>
</footer>`;
}

export function renderIndexPage(folder) {
  const { course, glossary, map } = folder;
  const lessons = courseLessons(course);
  const data = {
    kind: 'index',
    courseId: course.id,
    lessons: lessons.map((l) => ({ id: l.id, steps: folder.lessons.get(l.id).json.steps.map((s) => s.id) })),
  };
  const outline = course.parts
    .map(
      (part) => `<section class="outline-part"><h3>${escapeHtml(part.title)}</h3><ul>${part.lessons
        .map(
          (l) =>
            `<li><a href="lessons/${escapeHtml(l.id)}.html">${escapeHtml(l.title)}</a> <span class="lesson-progress" data-lesson-id="${escapeHtml(l.id)}"></span></li>`,
        )
        .join('')}</ul></section>`,
    )
    .join('');
  const layers = (map?.layers ?? [])
    .map(
      (layer) =>
        `<article class="map-layer"><h3>${escapeHtml(layer.title)}</h3><p>${escapeHtml(layer.summary)}</p><ul class="layer-paths">${layer.paths
          .map((p) => `<li><code>${escapeHtml(p)}</code></li>`)
          .join('')}</ul></article>`,
    )
    .join('');
  const flows = (map?.flows ?? [])
    .map(
      (flow) =>
        `<section class="map-flow"><h3>${escapeHtml(flow.title)}</h3><ol>${flow.steps
          .map((s) => `<li>${escapeHtml(s.title)} <code>${escapeHtml(s.path)}</code></li>`)
          .join('')}</ol></section>`,
    )
    .join('');
  return `${headBlock({ title: course.title, courseId: course.id, assetPrefix: 'assets/', pageScript: 'index-page.js', data })}
<body class="page-index">
${shellChrome()}
<h1>${escapeHtml(course.title)}</h1>
${course.description ? `<p class="course-desc">${escapeHtml(course.description)}</p>` : ''}
<section aria-labelledby="results-heading">
  <h2 id="results-heading">Your results</h2>
  <div id="results-summary" class="results-summary" aria-live="polite"></div>
</section>
<section aria-labelledby="outline-heading">
  <h2 id="outline-heading">Lessons</h2>
  <div id="lesson-outline">${outline}</div>
</section>
<section aria-labelledby="map-heading">
  <h2 id="map-heading">Repo map</h2>
  <div class="repo-map" id="repo-map"><div class="map-layers">${layers}</div>${flows}</div>
</section>
<section aria-labelledby="glossary-heading">
  <h2 id="glossary-heading">Glossary</h2>
  <dl class="glossary" id="glossary-list">${(glossary?.terms ?? [])
    .map((t) => `<dt>${escapeHtml(t.term)}</dt><dd>${renderMarkdown(t.definition)}</dd>`)
    .join('')}</dl>
</section>
${shellChromeEnd(course)}
</body></html>`;
}

export function renderLessonPage({ folder, lessonEntry, lessonRecord, refs, nav }) {
  const { course } = folder;
  const stages = parseLessonMarkdown(lessonRecord.md ?? '');
  const learn = stages.learn ? renderMarkdown(stages.learn) : '';
  const practiceIntro = stages.practice ? renderMarkdown(stages.practice) : '';
  const wrapUp = stages.wrapUp ? renderMarkdown(stages.wrapUp) : '';
  const json = lessonRecord.json;
  const mapLayers = folder.map?.layers ?? [];

  const steps = json.steps;
  const stepsHtml = steps.map((step, i) => renderStepBlock(step, i + 1, steps.length, refs, mapLayers)).join('\n');
  const data = {
    kind: 'lesson',
    courseId: course.id,
    lessonId: json.id,
    refs,
    answers: Object.fromEntries(
      steps.flatMap((s) => {
        const ev = evidenceAnswer(s);
        if (ev) return [[s.id, ev]];
        const ia = interactionAnswer(s);
        if (ia) return [[s.id, ia]];
        return [];
      }),
    ),
    nav,
  };

  return `${headBlock({
    title: `${lessonEntry.title} · ${course.title}`,
    courseId: course.id,
    assetPrefix: '../assets/',
    pageScript: 'lesson-page.js',
    data,
  })}
<body class="page-lesson" data-lesson-id="${escapeHtml(json.id)}">
${shellChrome()}
<nav class="lesson-nav" aria-label="Lesson">
  <a href="../index.html">Course home</a>
  ${nav.prev ? `<a rel="prev" href="${escapeHtml(nav.prev)}.html">← ${escapeHtml(nav.prevTitle)}</a>` : ''}
  ${nav.next ? `<a rel="next" href="${escapeHtml(nav.next)}.html">${escapeHtml(nav.nextTitle)} →</a>` : ''}
</nav>
<h1>${escapeHtml(lessonEntry.title)}</h1>
<p class="lesson-objective">${escapeHtml(lessonEntry.objective)}</p>
<nav class="lesson-jump" aria-label="Lesson sections">${[
    learn ? '<a href="#learn-heading">Learn</a>' : '',
    steps.length > 0 ? '<a href="#practice-heading">Practice</a>' : '',
    wrapUp ? '<a href="#wrap-heading">Wrap up</a>' : '',
  ]
    .filter(Boolean)
    .join('')}</nav>
<article class="lesson-stages">
  ${
    learn
      ? `<section class="stage stage-learn" aria-labelledby="learn-heading">
    <h2 id="learn-heading">Learn</h2>
    <div class="md">${learn}</div>
  </section>`
      : ''
  }
  ${steps.length > 0 ? `<section class="stage stage-practice" aria-labelledby="practice-heading">
    <h2 id="practice-heading">Practice</h2>
    ${practiceIntro ? `<div class="practice-intro md">${practiceIntro}</div>` : ''}
    <div class="practice-steps">${stepsHtml}</div>
  </section>` : ''}
  ${wrapUp ? `<section class="stage stage-wrap" aria-labelledby="wrap-heading">
    <h2 id="wrap-heading">Wrap up</h2>
    <div class="md">${wrapUp}</div>
  </section>` : ''}
</article>
${shellChromeEnd(course)}
</body></html>`;
}