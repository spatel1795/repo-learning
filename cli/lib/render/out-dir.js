import { access, readdir, realpath, rm } from 'node:fs/promises';
import path from 'node:path';

const MARKER = '.repolearn-build';

function insideOrEqual(child, parent) {
  return child === parent || child.startsWith(parent + path.sep);
}

function conflicts(a, b) {
  return insideOrEqual(a, b) || insideOrEqual(b, a);
}

export async function assertSafeOutDir(out, courseDir, repo) {
  const outAbs = path.resolve(out);
  const outReal = await realpathOfNearest(outAbs);
  const courseReal = await realpath(path.resolve(courseDir));
  const repoReal = await realpath(path.resolve(repo));

  if (conflicts(outReal, courseReal)) {
    throw new Error(`output directory must not be inside, contain, or equal the course directory (${courseReal})`);
  }
  if (conflicts(outReal, repoReal)) {
    throw new Error(`output directory must not be inside, contain, or equal the repo (${repoReal})`);
  }

  let entries;
  try {
    entries = await readdir(outAbs);
  } catch (err) {
    if (err.code === 'ENOENT') return { outAbs, outReal };
    throw err;
  }
  if (entries.length === 0) return { outAbs, outReal };
  if (!entries.includes(MARKER)) {
    throw new Error(`output directory is not empty and lacks ${MARKER}; refusing to overwrite`);
  }
  return { outAbs, outReal };
}

// The out dir may not exist yet; resolve its nearest existing ancestor so a symlinked
// parent (macOS /tmp -> /private/tmp included) cannot hide that it sits inside the repo.
async function realpathOfNearest(abs) {
  const missing = [];
  let dir = abs;
  for (;;) {
    try {
      return path.join(await realpath(dir), ...missing.reverse());
    } catch (err) {
      if (err.code !== 'ENOENT' || path.dirname(dir) === dir) throw err;
      missing.push(path.basename(dir));
      dir = path.dirname(dir);
    }
  }
}

export async function emptyOutDir(outAbs) {
  try {
    await access(outAbs);
  } catch (err) {
    if (err.code === 'ENOENT') return;
    throw err;
  }
  const entries = await readdir(outAbs, { withFileTypes: true });
  for (const ent of entries) {
    await rm(path.join(outAbs, ent.name), { recursive: true, force: true });
  }
}

export { MARKER };