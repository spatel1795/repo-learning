const PATTERNS = [
  { kind: 'AWS access key id', re: /AKIA[0-9A-Z]{16}/ },
  { kind: 'PEM private key', re: /-----BEGIN[A-Z ]*PRIVATE KEY-----/ },
  { kind: 'GitHub token', re: /gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}/ },
  { kind: 'Slack token', re: /xox[baprs]-[A-Za-z0-9-]{10,}/ },
  { kind: 'Google API key', re: /AIza[0-9A-Za-z\-_]{35}/ },
  { kind: 'Stripe live key', re: /sk_live_[0-9a-zA-Z]{24,}/ },
  {
    kind: 'credential assignment',
    re: /(?:password|passwd|secret|token|api[_-]?key)["']?\s*[:=]\s*["']([^"'\s]{8,})["']/i,
  },
];

export function maskSecret(value) {
  const s = String(value);
  if (s.length <= 4) return '****';
  return `${s.slice(0, 3)}…${s.slice(-2)}`;
}

export function scanTextForSecret(text) {
  for (const { kind, re } of PATTERNS) {
    const m = re.exec(text);
    if (m) {
      const matched = m[0];
      const label = kind === 'credential assignment' ? 'secret-like assignment' : kind;
      return { kind: label, message: `Possible ${label} (${maskSecret(matched)})` };
    }
  }
  return null;
}

export function scanLinesForSecret(lines) {
  return scanTextForSecret(lines.join('\n'));
}

export const SECRET_PATTERN_KINDS = PATTERNS.map((p) => p.kind);