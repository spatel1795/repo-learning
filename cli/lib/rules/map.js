import { access } from 'node:fs/promises';
import path from 'node:path';

export function refUnderLayerPath(refPath, layerPath) {
  if (layerPath.endsWith('/')) {
    const dir = layerPath;
    return refPath.startsWith(dir) || refPath === dir.slice(0, -1);
  }
  return refPath === layerPath;
}

export function layerTaughtByRefs(layer, lessonRefPaths) {
  return lessonRefPaths.some((p) => layer.paths.some((lp) => refUnderLayerPath(p, lp)));
}

export async function repoPathExists(repoRoot, repoPath) {
  if (path.isAbsolute(repoPath) || repoPath.split(/[\\/]/).includes('..')) return false;
  const target = path.join(repoRoot, repoPath);
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}