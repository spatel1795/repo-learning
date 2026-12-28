#!/usr/bin/env bash
# Runnable handoff for integrated #19 / #18 trials. Does not touch examples/sample-course or runtime/.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

SOURCE="${SOURCE:-$ROOT/examples/sample-repo}"
COURSE="${COURSE:-$ROOT/out/tour-course}"
OUT="${OUT:-$ROOT/out/generated-tour}"
PLUGIN_ROOT="$ROOT"

echo "=== repo-learning integrated run (#19) ==="
echo "Prerequisites: npm ci; Claude Code with this plugin loaded (--plugin-dir $ROOT)"
echo ""
echo "Source (read-only): $SOURCE"
echo "Course output:      $COURSE"
echo "Build output:       $OUT"
echo ""

if ! command -v node >/dev/null; then
  echo "error: node required" >&2
  exit 1
fi

echo "1) Scaffold empty course (records repo commit when --repo set):"
echo "   node cli/repolearn.js init \"$COURSE\" --repo \"$SOURCE\""
echo ""
echo "2) Author with plugin skill repo-learning (privacy gate → explorer → planner → sample lesson → critic → reviewer)."
echo "   Use repolearn cite for every Ref:"
echo "   node cli/repolearn.js cite --repo \"$SOURCE\" --path app/main.py --lines 7-9 --json"
echo ""
echo "3) Validate and build (host runs CLI; reviewer agent is read-only on check JSON):"
echo "   node cli/repolearn.js check \"$COURSE\" --repo \"$SOURCE\" --json"
echo "   node cli/repolearn.js build \"$COURSE\" --repo \"$SOURCE\" --out \"$OUT\""
echo "   Control shape for practice-only + bug hunt: examples/practice-control-course/"
echo "   open \"file://$OUT/index.html\""
echo ""
echo "4) Optional plugin evals (requires claude CLI; costs model usage; synthetic fixtures only):"
echo "   # one case filter per call: the CLI keeps only the last one"
echo "   claude plugin eval . --case 'request-tour-*' --ablation none --trust-plugin"
echo "   claude plugin eval . --case ordinary-coding-no-authoring --ablation none --trust-plugin"
echo "   claude plugin eval . --case 'privacy-gate-*' --ablation none --trust-plugin"
echo "   claude plugin eval . --case repair-budget-finite --ablation none --trust-plugin"
echo "   claude plugin eval . --case goal-over-richer-lesson --ablation none --trust-plugin"
echo "   npm run eval:critic   # Curriculum critic cases; threshold in evals/pass-rate.js"
echo "   # or full suite: claude plugin eval . --ablation none --trust-plugin --no-publish"
echo ""
echo "5) Compare generated trace/Refs to fixture without overwriting:"
echo "   diff -ru examples/sample-course \"$COURSE\" || true"
echo ""
echo "6) Second Source example (TypeScript CLI): examples/parcel-cli/"
echo "   SOURCE=$ROOT/examples/parcel-cli COURSE=$ROOT/out/parcel-course OUT=$ROOT/out/generated-parcel $0"
echo ""

if [[ "${RUN_SCAFFOLD:-}" == "1" ]]; then
  mkdir -p "$(dirname "$COURSE")"
  node cli/repolearn.js init "$COURSE" --repo "$SOURCE"
  echo "Scaffolded $COURSE"
fi

if [[ "${RUN_CHECK:-}" == "1" ]]; then
  node cli/repolearn.js check "$COURSE" --repo "$SOURCE"
fi

if [[ "${RUN_BUILD:-}" == "1" ]]; then
  node cli/repolearn.js build "$COURSE" --repo "$SOURCE" --out "$OUT"
fi