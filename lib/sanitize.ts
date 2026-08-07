import sanitizeHtml from 'sanitize-html';

// Single-author CMS: allow rich editorial markup but strip anything executable.
export function sanitizePostHtml(dirty: string): string {
  return sanitizeHtml(dirty, {
    allowedTags: [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'p', 'a', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code',
      'strong', 'em', 'b', 'i', 'u', 's', 'span', 'div', 'br', 'hr',
      'img', 'figure', 'figcaption',
      'table', 'thead', 'tbody', 'tr', 'th', 'td',
      'sup', 'sub', 'mark', 'small', 'del', 'ins',
    ],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading', 'style'],
      span: ['style'],
      '*': ['class', 'id'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['http', 'https'] },
    // Only safe numeric/colour styles — no url()/expression.
    allowedStyles: {
      span: {
        color: [
          /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/,
          /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/,
        ],
      },
      img: {
        width: [/^\d{1,3}(?:\.\d+)?%$/, /^\d{1,4}(?:\.\d+)?px$/],
        height: [/^\d{1,4}(?:\.\d+)?px$/, /^auto$/],
      },
    },
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer' }, true),
    },
  });
}
