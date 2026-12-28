#!/usr/bin/env node
// `claude plugin eval --threshold` gates the mean grader score, which hides a run that failed one grader.
// This gate counts whole runs instead: a case must pass at least two thirds of them.
import { readFileSync } from 'node:fs';

const [file] = process.argv.slice(2);
if (!file) {
  console.error('usage: node evals/pass-rate.js <result.json from claude plugin eval --json>');
  process.exit(2);
}

const { cases } = JSON.parse(readFileSync(file, 'utf8'));
if (!cases?.length) {
  console.error('No eval cases ran; check the --case or --tag filter.');
  process.exit(1);
}

const below = cases.flatMap(({ name, arms }) => {
  const runs = arms.with.length;
  const passed = arms.with.filter((run) => run.passed).length;
  return runs === 0 || passed * 3 < runs * 2 ? [`${name}: ${passed} of ${runs} runs passed`] : [];
});

if (below.length) {
  console.error(`Below the 2-of-3 pass threshold:\n${below.join('\n')}`);
  process.exitCode = 1;
}
