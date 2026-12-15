# Porting plan: features to keep

Feature inventory from the author's earlier private build, mapped to modules here. Only generic code is ported, and each file is scrubbed of source-specific names, data, and copy before it lands. Course content from that build is **not** ported.

| Feature | Target | Notes |
|---|---|---|
| Light/dark theme | `runtime/shell/theme` | Keep early-init to avoid flash |
| Text size adjuster | `runtime/shell/text-size` | |
| Notes, highlights, backup/restore | `runtime/shell/notes` | Largest module; split storage from UI |
| Progress and "your results" | `runtime/shell/progress` + index page from `build` | |
| BeeLine gradient reader | `runtime/shell/beeline` | Opt-in, off by default. Also a paste-in "gradient reader" page |
| Code panel (right side) | `runtime/shell/code-panel` | Driven by Refs |
| Voice dictation | `runtime/shell/dictation` | Feeds Self-check answers. Local processing only |
| Search (⌘K) | `runtime/shell/search` | |
| Glossary hover | `runtime/shell/glossary` | |
| Stepper / tracer | `runtime/interactions` (flow stepper used by bug hunt) | |
| Layer sort + clickable map | `runtime/interactions/layer-sort-map` | Map data comes from `map.json` |
| Decision cards | `runtime/interactions/decision-cards` | |
| Bug hunt | `runtime/interactions/bug-hunt` | |
| Review-the-PR | `runtime/interactions/pr-review` | |
| Mixed spaced review | later | Slice 4: review queue + lesson warm-up questions |
| Algorithms lessons | later | Candidate for a fundamentals Pack |
| Local-model grading | dropped | Replaced by Self-check and Evidence tasks (ADR 0003) |
