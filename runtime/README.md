# runtime

Browser-side code copied verbatim into every generated site. Built courses load **classic** scripts (not ES modules) so pages work from `file://` in Chrome. No build step in the runtime folder itself; no network at runtime.

| Folder | Contents |
|---|---|
| `shell/` | theme (light/dark), text-size control, notes and highlights with backup/restore, progress tracking, BeeLine gradient, code panel |
| `interactions/` | Playable **bug hunt** (`bug-hunt.js`); other interaction types still use the build-time answer key until their `mount()` modules land. |
| `self-check/` | expert-answer reveal + key-point checklist; evidence-task checkers |

Bug hunts keep partial work, first submission, hints and review separate from the first successful result. Opening the answer key before success keeps the hunt in review. Other answer-key activities count as done, not correct.

**Accessibility**: every Interaction has a keyboard path and a non-drag path (WCAG 2.2, 2.5.7). Controls carry screen-reader labels. Motion respects `prefers-reduced-motion`. BeeLine is off by default.

**State**: browser storage is namespaced by the course id assigned at initialization. If saving fails, export before leaving the page. See [offline storage limitations](docs/practice-file-url.md).

Ported from the author's earlier private build as generic modules only, after scrubbing. See `docs/PORTING.md`.
