# runtime

Browser-side code copied verbatim into every generated site. Built courses load **classic** scripts (not ES modules) so pages work from `file://` in Chrome. No build step in the runtime folder itself; no network at runtime.

| Folder | Contents |
|---|---|
| `shell/` | theme (light/dark), text-size control, notes and highlights with backup/restore, progress tracking, BeeLine gradient, code panel |
| `interactions/` | Slice 1: interaction content is built into the HTML; `interactions.js` marks steps done when the answer-key disclosure opens. Full `mount()` modules come later. |
| `self-check/` | expert-answer reveal + key-point checklist; evidence-task checkers |

**Interface for an Interaction**: `mount(el, data, { onResult })` where `onResult({ lessonId, stepId, status: 'correct'|'redo'|'done', evidence? })`. The shell persists results; Interactions never touch storage directly.

**Accessibility**: every Interaction has a keyboard path and a non-drag path (WCAG 2.2, 2.5.7). Controls carry screen-reader labels. Motion respects `prefers-reduced-motion`. BeeLine is off by default.

**State**: everything lives in the browser's `localStorage`, namespaced per course id, with export/import as a JSON file.

Ported from the author's earlier private build as generic modules only, after scrubbing. See `docs/PORTING.md`.
