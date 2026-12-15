import type { Post } from '@/lib/types';
import { cn } from '@/lib/utils';

type Reference = NonNullable<Post['references']>[number];

type Item = {
  text: string;
  description: string;
  href?: string;
  external: boolean;
  /** Where the link leads, shown on screen. */
  host?: string;
  /** The whole address, shown in print where a link can't be followed. */
  address?: string;
};

// Resolves site paths when the configured site address can't be read.
const FALLBACK_BASE = 'https://site.invalid';

function parseSite(siteUrl: string): URL | undefined {
  try {
    return new URL(siteUrl);
  } catch {
    return undefined;
  }
}

/**
 * Only site paths and http(s) addresses become links; anything else stays plain text. A path is
 * checked by resolving it, so one that really leaves the site ("//host", "/\host") is treated, and
 * labelled, as the external link it is.
 */
function toLink(raw: string, site: URL | undefined): { href: string; external: boolean; url?: URL } | undefined {
  if (!raw) return undefined;
  const base = site ?? new URL(FALLBACK_BASE);
  let url: URL;
  try {
    url = raw.startsWith('/') ? new URL(raw, base) : new URL(raw);
  } catch {
    return undefined;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined;
  if (url.origin === base.origin) {
    // Linked as a path, so it also works away from the production host.
    return { href: `${url.pathname}${url.search}${url.hash}`, external: false, url: site ? url : undefined };
  }
  return { href: url.href, external: true, url };
}

function toItem(ref: Reference, site: URL | undefined): Item | undefined {
  const link = toLink(ref.url.trim(), site);
  const hostname = link?.url?.hostname.replace(/^www\./, '');
  const shortAddress = link?.url ? `${hostname}${link.url.pathname.replace(/\/$/, '')}` : undefined;
  const title = ref.title.trim();
  let description = ref.description.trim();
  let text = title || shortAddress || '';
  if (!text) {
    text = description;
    description = '';
  }
  if (!text) return undefined;
  return {
    text,
    description,
    href: link?.href,
    external: link?.external ?? false,
    // An untitled reference already reads as its address, so it needs no host line.
    host: title ? hostname : undefined,
    address: link?.url?.href ?? link?.href,
  };
}

/**
 * An article's references, set after its body: an ordered list of linked titles, each followed by
 * the host it leads to and an optional note. Renders nothing when no reference can be shown.
 */
export function ReferencesList({
  references,
  siteUrl,
  className,
}: {
  references: Reference[];
  siteUrl: string;
  className?: string;
}) {
  const site = parseSite(siteUrl);
  const items = references.map((ref) => toItem(ref, site)).filter((item): item is Item => Boolean(item));
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="article-references" className={className}>
      <h2 id="article-references" className="font-display text-h3 text-ink">
        References
      </h2>
      <ol className="mt-5 list-decimal space-y-5 ps-8 text-body text-ink-secondary marker:font-mono marker:text-caption marker:text-ink-muted">
        {items.map((item, i) => (
          <li key={i} className="ps-1">
            {item.href ? (
              <a
                href={item.href}
                rel={item.external ? 'noopener noreferrer' : undefined}
                className="text-accent underline decoration-1 underline-offset-[3px] [overflow-wrap:anywhere] hover:decoration-2"
              >
                {item.text}
              </a>
            ) : (
              <span className="text-ink [overflow-wrap:anywhere]">{item.text}</span>
            )}
            {item.host && (
              <p className="mt-1 font-mono text-eyebrow text-ink-muted [overflow-wrap:anywhere]">
                <span className="print:hidden">{item.host}</span>
                <span className="hidden print:inline">{item.address}</span>
              </p>
            )}
            {item.description && (
              <p className={cn('max-w-measure text-caption text-ink-secondary', item.host ? 'mt-1.5' : 'mt-1')}>
                {item.description}
              </p>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
