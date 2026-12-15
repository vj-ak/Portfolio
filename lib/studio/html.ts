// Dependency-free readers over the sanitized article HTML the editor produces, shared by the
// server (metrics, checks) and the browser (the editor's margin). Tag shapes are the editor's own.

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  mdash: '—',
  ndash: '–',
  hellip: '…',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
};

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === '#') {
      const n = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

// Inline formatting sits inside a word as often as around it ("<em>Server</em>-side"), so its
// tags vanish; every other tag marks a boundary between words.
const INLINE_TAG = /<\/?(?:a|abbr|b|bdi|bdo|cite|code|data|del|dfn|em|i|ins|kbd|mark|q|s|samp|small|span|strong|sub|sup|time|u|var)\b[^>]*>/gi;

/** Visible text of an HTML fragment, with block boundaries kept as spaces. */
export function htmlToText(html: string): string {
  return decodeEntities(
    html
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(INLINE_TAG, '')
      .replace(/<\/?[a-z][^>]*>/gi, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function attr(tag: string, name: string): string | null {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'));
  if (!m) return null;
  return decodeEntities(m[2] ?? m[3] ?? '');
}

export type HeadingInfo = { level: number; text: string };

export function readHeadings(html: string): HeadingInfo[] {
  const out: HeadingInfo[] = [];
  for (const m of html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)) {
    out.push({ level: Number(m[1]), text: htmlToText(m[2]) });
  }
  return out;
}

export type ImageInfo = { src: string; alt: string };

export function readImages(html: string): ImageInfo[] {
  return [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => ({
    src: attr(m[0], 'src') ?? '',
    alt: (attr(m[0], 'alt') ?? '').trim(),
  }));
}

export type LinkInfo = { href: string; text: string };

export function readLinks(html: string): LinkInfo[] {
  return [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map((m) => ({
    href: attr(`<a ${m[1]}>`, 'href') ?? '',
    text: htmlToText(m[2]),
  }));
}

export function countCodeBlocks(html: string): number {
  return (html.match(/<pre\b/gi) ?? []).length;
}

/** The first paragraph with any text, for checks that care about the opening. */
export function firstParagraphText(html: string): string {
  for (const m of html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
    const text = htmlToText(m[1]);
    if (text) return text;
  }
  return '';
}

/** Each block-level element's text in document order; the unit revision comparisons diff. */
export function blockTexts(html: string): string[] {
  const parts = html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .split(/<\/(?:p|h[1-6]|li|blockquote|pre|figcaption|td|th)>|<br\s*\/?>|<hr\b[^>]*>/i);
  const out: string[] = [];
  for (const part of parts) {
    const images = readImages(part).map((img) => `[Image${img.alt ? `: ${img.alt}` : ''}]`);
    const text = htmlToText(part);
    for (const label of images) out.push(label);
    if (text) out.push(text);
  }
  return out;
}
