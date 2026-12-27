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

function exampleRenderer(refs) {
  return Object.assign(new marked.Renderer(), {
    link: renderer.link,
    html: renderer.html,
    heading(heading) {
      const html = marked.Renderer.prototype.heading.call(this, heading);
      let ref;
      for (const token of heading.tokens) {
        if (token.type !== 'link' || !token.href.startsWith('ref:')) continue;
        if (ref) return html;
        ref = refs[token.href.slice(4)];
      }
      if (!ref) return html;

      const lines = ref.snippets.map(({ line, text }) =>
        `<span class="source-example-line"><span class="line-num">${line}</span><span>${escapeHtml(text)}</span></span>`,
      ).join('\n');
      const label = `${ref.path}, lines ${ref.start}–${ref.end}`;
      return `${html}<pre class="code-snap source-example" tabindex="0" aria-label="${escapeHtml(label)}"><code>${lines}</code></pre>\n`;
    },
  });
}

export function renderMarkdown(md, refs) {
  if (!md?.trim()) return '';
  const raw = marked.parse(md, { renderer: refs ? exampleRenderer(refs) : renderer, async: false });
  return sanitizeHtml(String(raw));
}