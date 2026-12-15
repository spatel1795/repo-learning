import { marked } from 'marked';
import { escapeHtml } from './escape.js';
import { sanitizeHtml } from './sanitize.js';

marked.use({ gfm: true, breaks: false });

const renderer = new marked.Renderer();
renderer.link = function ({ href, tokens }) {
  // Inline formatting (code spans, emphasis) survives; the whole page is sanitized afterwards.
  const inner = this.parser.parseInline(tokens);
  if (href?.startsWith('ref:')) {
    return `<button type="button" class="ref-link" data-ref="${escapeHtml(href.slice(4))}">${inner}</button>`;
  }
  const safe = href && /^(https?:|mailto:|#)/i.test(href) ? href : '#';
  return `<a href="${escapeHtml(safe)}">${inner}</a>`;
};
renderer.html = () => '';

export function renderMarkdown(md) {
  if (!md?.trim()) return '';
  const raw = marked.parse(md, { renderer, async: false });
  return sanitizeHtml(String(raw));
}