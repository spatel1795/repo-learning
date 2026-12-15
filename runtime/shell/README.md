# shell

Chrome blocks ES module scripts on `file://`, so built courses load these files as **classic** scripts from `assets/`.

- `theme-init.js` — runs in `<head>` before paint; restores theme and text size from `localStorage`.
- `storage.js` — namespaced `localStorage` helpers and JSON backup export/import.
- `shell.js` — header tools, code panel, per-lesson notes and highlights.
- `shell.css` — layout, themes, BeeLine, reduced-motion-safe styles.
- `index-page.js` / `lesson-page.js` — page bootstraps after `DOMContentLoaded`.