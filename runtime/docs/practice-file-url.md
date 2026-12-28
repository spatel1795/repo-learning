# Practice persistence under `file://`

Manual matrix for issue #18. Build the control course, open lesson HTML from disk (`file://`), and walk through wrong choice → retry → hint → reveal → unassisted success on a fresh browser profile.

Automated checks in `tests/practice.test.js` and `tests/storage.test.js` exercise storage and interaction logic in JSDOM. Browser automation lives in `tests/browser/` (Playwright over real `file://` pages). Those tests use **throwaway contexts only** (never your default browser profile).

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

## Playwright commands

| Command | What it runs |
|---|---|
| `npm run test:browser` | All specs, **system Chrome** only. Generated specs **skip** when their lesson HTML is missing; practice control + storage specs always run. |
| `REQUIRE_GENERATED=1 npm run test:browser` | Same suite; `tests/browser/generated-build.js` **fails once** if either `out/generated-tour` or `out/generated-parcel` lesson is missing (integrated #18/#19 gate). Env: `GENERATED_COURSE_OUT`, `GENERATED_PARCEL_OUT`, `GENERATED_LESSON`. |
| `npm run test:browser:practice` | `practice.spec.js` on Chrome, Firefox, and Playwright WebKit |
| `npm run test:browser:storage` | `storage-file-url.spec.js` on Chrome, Firefox, and WebKit (quota, denied, isolation, backup import, cross-context resume) |
| `npm run test:browser:matrix` | Full browser suite on Chrome, Firefox, and WebKit |

Install bundled engines when needed: `npx playwright install firefox webkit` (Chrome uses the system install via `channel: 'chrome'`).

## What to verify per browser

| Step | Expected |
|---|---|
| Partial answer | Radio selection and misconception nudge survive reload |
| Wrong candidate | A misconception clue without disclosing the answer key |
| Navigate away | Course home progress shows redo/correct; lesson restores step state |
| Retry success | After at least one wrong check, a later correct answer with **no hint opened** → `RepolearnStorage` progress `correct_retry` (`stepState.success` matches) |
| Hinted success | Any hint opened before success (even closed again) → progress `correct_hinted` |
| First-try success | Correct on first check with no hints → `correct` |
| Reveal | Labeled review-only before opening; does not award success (`review`) |
| Source | Inspect opens cited Ref with line marker (outline, not color-only); close restores Inspect button focus |
| 320px width | Source panel fullscreen overlay (`position: fixed; inset: 0`) |
| Wide (≥960px) | Source panel in right column (`sticky`, bordered left) |
| Storage denied | Banner offers export; in-memory session works until tab close |
| Quota full | Banner switches to denied; export still includes unsaved work |
| Wrong backup course | Import rejects with “different course”; progress unchanged |
| Cross-context | Export in one profile/context, import in another, reload restores step UI |
| Same title, different course id | `localStorage` keys do not leak between `data-course-id` values |

## Browser matrix (2026-12-27)

| Browser | Version | Offline checks on macOS arm64 |
|---|---|---|
| Google Chrome | 160.0.8195.44 | System browser, isolated Playwright contexts |
| Firefox | 162.0 | Playwright Firefox; also tested with `dom.storage.enabled` disabled |
| WebKit | 27.2 | Playwright engine, not system Safari. Option+Tab moves from a text field to a button. |
| Safari | Unverified | WebDriver could not start because remote automation was disabled. |

The suite follows a partial investigation through another Lesson and home,
then opens a new tab in the same context and reloads. It tests restoring a
backup into a separate context and rejecting it in a different course with
an identically named folder. The quota case fills real browser storage.
The repeatable denied-storage case simulates a blocked storage getter; a
separate Firefox run with storage disabled verified the warning and download.

### System Safari (manual)

Repeat the table in [What to verify per browser](#what-to-verify-per-browser) in a **new Safari profile or private window** so you do not mix with daily browsing data:

```bash
node cli/repolearn.js build examples/practice-control-course --repo examples/sample-repo --out /tmp/practice-control-18
open -a Safari /tmp/practice-control-18/lessons/ada-409.html
```

Export/import through the course tools menu before switching between home and lesson if Safari isolates each `file://` path.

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

## Known limitations

- **`file://` isolation:** Browsers may treat each on-disk path as a separate origin; lesson and home may not share storage even with the same course id. The shell warns and offers export/import.
- **Private / blocked storage:** Strict settings can deny `localStorage`; banner explains in-memory-only behavior for that tab.
- **Playwright vs Safari:** Bundled WebKit approximates Safari; system Safari still needs the manual pass above.