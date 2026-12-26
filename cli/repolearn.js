#!/usr/bin/env node
// repolearn: the exact half of repo-learning. Checks and builds a CourseFolder.
// The judgment half (writing the CourseFolder) lives in skills/ and agents/.
//
// Interface notes:
// - `check` exits 1 on any blocking finding; warnings never change the exit code.
// - `build` runs `check` first and writes nothing if it blocks.
// - Neither command writes to the repo, and neither calls a model.

import { parseArgs } from 'node:util';
import { init } from './lib/init.js';
import { check, formatReport } from './lib/check.js';
import { build } from './lib/build.js';
import { cite, parseLineRange } from './lib/cite.js';

const USAGE = `usage:
  repolearn init  <course-dir> [--repo <path>]
  repolearn check <course-dir> --repo <path> [--json]
  repolearn build <course-dir> --repo <path> --out <dir>
  repolearn cite  --repo <path> --path <relative> --lines <start-end> [--json]`;

const NEEDS = { init: [], check: ['repo'], build: ['repo', 'out'], cite: ['repo', 'path', 'lines'] };

let parsed;
try {
  parsed = parseArgs({
    args: process.argv.slice(2),
    allowPositionals: true,
    options: {
      repo: { type: 'string' },
      out: { type: 'string' },
      path: { type: 'string' },
      lines: { type: 'string' },
      json: { type: 'boolean' },
    },
  });
} catch (err) {
  usage(err.message);
}
const { positionals: [cmd, courseDir, ...extra], values } = parsed;
if (!(cmd in NEEDS)) usage();
if (cmd !== 'cite' && (!courseDir || extra.length)) usage();
if (cmd === 'cite' && (courseDir || extra.length)) usage();
const missing = NEEDS[cmd].filter((flag) => !values[flag]);
if (missing.length) usage(`${cmd} needs ${missing.map((f) => `--${f}`).join(' and ')}`);

try {
  process.exitCode = await run();
} catch (err) {
  console.error(`repolearn ${cmd}: ${err.message}`);
  process.exitCode = 1;
}

async function run() {
  if (cmd === 'cite') {
    const range = parseLineRange(values.lines);
    if (!range) usage('cite needs --lines as start-end, e.g. 7-9');
    const result = await cite(values.repo, { path: values.path, ...range });
    if (values.json) {
      console.log(JSON.stringify(result, null, 2));
    } else if (result.ok) {
      console.log(JSON.stringify(result.ref));
    } else {
      console.error(`cite: ${result.message}`);
    }
    return result.ok ? 0 : 1;
  }
  if (cmd === 'init') {
    const { files } = await init(courseDir, { repo: values.repo });
    console.log(`Wrote ${files.length} files to ${courseDir}`);
    return 0;
  }
  if (cmd === 'check') {
    const report = await check(courseDir, { repo: values.repo });
    console.log(values.json ? JSON.stringify(report, null, 2) : formatReport(report));
    return report.ok ? 0 : 1;
  }
  const result = await build(courseDir, { repo: values.repo, out: values.out });
  console.log(formatReport(result.report));
  if (!result.ok) return 1;
  console.log(`Built ${result.files.length} files. Open ${result.index}`);
  return 0;
}

function usage(message) {
  if (message) console.error(message);
  console.error(USAGE);
  process.exit(2);
}
