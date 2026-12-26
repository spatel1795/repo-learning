# Practice persistence under `file://`

Manual matrix for issue #18. Build the control course, open lesson HTML from disk (`file://`), and walk through wrong choice → retry → hint → reveal → unassisted success on a fresh browser profile.

Automated checks in `tests/practice.test.js` and `tests/storage.test.js` exercise storage and interaction logic in JSDOM; they are **not** a substitute for the browser matrix below.

## Reproducible build

```bash
node cli/repolearn.js check examples/practice-control-course --repo examples/sample-repo
node cli/repolearn.js build examples/practice-control-course --repo examples/sample-repo --out /tmp/practice-control-18
open /tmp/practice-control-18/lessons/ada-409.html
```

Rebuild after runtime shell changes so copied `assets/*.js` match `runtime/shell/` (a stale `index-page.js` will hide `redo` / `review` on the course home).

Full sample course (multiple interaction types):

```bash
node cli/repolearn.js build examples/sample-course --repo examples/sample-repo --out /tmp/library-checkout
```

Two identical `repolearn.js build` runs to different `--out` directories produced byte-identical trees in this environment (2026-12-26).

## What to verify per browser

| Step | Expected |
|---|---|
| Partial answer | Radio selection and misconception nudge survive reload |
| Navigate away | Course home progress shows redo/correct; lesson restores step state |
| Hint | Opening a hint is remembered; success counts as `correct_hinted` if any hint or wrong try preceded it |
| Reveal | Labeled review-only before opening; does not award success |
| Source | Inspect opens cited Ref with line marker (outline, not color-only); close restores Inspect button focus |
| 320px width | Source panel fullscreen overlay (`position: fixed; inset: 0`) |
| Wide (≥960px) | Source panel in right column (`sticky`, bordered left) |
| Storage denied | Banner offers export; in-memory session works until tab close |
| Wrong backup course | Import rejects with “different course” |

## Browser matrix (real `file://` UI)

Evidence from Chrome on macOS using **agent-browser 0.39.4** (Chromium CDP) against `/tmp/practice-control-18` after `check` + `build` above. Pointer and keyboard (Tab/Space to select, Enter on **Check answer**) were used; no drag gestures.

| Browser | Version | `file://` persistence | Interaction flow | Notes |
|---|---|---|---|---|
| Chrome | 160.0.8195.44 | **Pass** (with caveat) | **Pass** | Isolated-storage banner on disk pages; `localStorage` held progress for this Chrome session across lesson ↔ home ↔ reload. Screenshots: `/tmp/practice-18-evidence/panel-320.png`, `panel-wide.png`. |
| Firefox | — | Not run | — | Not installed on test host. |
| Safari | — | Not run | — | System Safari present; agent-browser only drives Chrome here. Run this matrix manually in Safari. |
| Edge | — | Not run | — | Not installed on test host. |

### Chrome evidence (2026-12-26)

- **Wrong → retry:** Selecting `app/services/checkout.py:25` and **Check answer** shows nudge *“The comparison is right…”* without revealing the answer key.
- **Hint:** `Hint 1` opens and stays open after leaving the lesson and returning.
- **Navigate + reload:** After wrong answer, course home badge reads `0 of 1 steps done · 1 in progress or review` (requires current `index-page.js` in the build). Lesson restores radio `checkout-guards:25`, nudge text, and hint open state; **Reload** keeps the same.
- **Reveal:** Opening the key before success leaves home progress in review, not complete.
- **Unassisted success:** Fresh profile; select `app/store/memory.py:22`, **Check answer** → visible “Correct.”; home shows `1 of 1 steps done` and `1 of 1 practice steps complete.`
- **Source / 320 vs wide:** At 320×640, Inspect fills the viewport overlay with `code-line-marker` outline on line 22. At 1280×900, Source sits in the right column beside the lesson (see screenshots).
- **Storage mode:** Banner text: *“Opened from disk: progress may not carry between course pages. Export a backup…”* (`RepolearnStorage` `isolated` mode on `file://`). In this Chrome run, `localStorage` keys `repolearn:practice-control-ada409:progress` and `stepState` were readable on both `index.html` and `lessons/ada-409.html`; still export before switching pages if a browser isolates origins per path.
- **Wrong-course backup:** Exercised in `tests/storage.test.js` (`importBackup` throws *different course* without mutating state). Not re-run via file picker in this pass.

### Known limitations

- **`file://` isolation:** Browsers may treat each on-disk path as a separate origin; lesson and home may not share storage even with the same course id. The shell warns and offers export/import.
- **Private / blocked storage:** Strict settings can deny `localStorage`; banner explains in-memory-only behavior for that tab.
- **Manual browsers:** Firefox, Safari, and Edge still need the same matrix on a machine where they are installed.

## Harness (optional)

```bash
export AGENT_BROWSER_SESSION="practice-file-url-$(date +%s)"
LESSON="file:///tmp/practice-control-18/lessons/ada-409.html"
agent-browser open "$LESSON"
agent-browser snapshot -i -c
# drive refs from snapshot: radios, Check answer, hints, Reveal
agent-browser set viewport 320 640   # overlay layout
agent-browser set viewport 1280 900  # wide layout
```

Test host: macOS 26.7.3 (arm64).