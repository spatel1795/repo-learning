import { JSDOM } from 'jsdom';
import createDOMPurify from 'dompurify';

let purify;

function getPurify() {
  if (!purify) {
    const window = new JSDOM('').window;
    purify = createDOMPurify(window);
  }
  return purify;
}

const ALLOWED_TAGS = [
  'p',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'strong',
  'em',
  'code',
  'pre',
  'blockquote',
  'a',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
  'br',
  'button',
  'span',
  'div',
  'hr',
];

const ALLOWED_ATTR = [
  'href',
  'class',
  'type',
  'data-ref',
  'data-line',
  'data-step-id',
  'id',
  'aria-expanded',
  'aria-controls',
  'aria-live',
  'aria-label',
  'aria-describedby',
  'role',
  'tabindex',
  'colspan',
  'rowspan',
];

// DOMPurify's default URI check stays: a custom ALLOWED_URI_REGEXP is applied to every
// non-URI-safe attribute value too, which strips `type` and `data-ref` from Ref buttons.
// Link hrefs are already limited to http(s), mailto and # by the Markdown renderer.
export function sanitizeHtml(dirty) {
  return getPurify().sanitize(dirty, { ALLOWED_TAGS, ALLOWED_ATTR, ALLOW_DATA_ATTR: false });
}