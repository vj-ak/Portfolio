import Link from 'next/link';
import { FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import { pageHeaderData, projectHeader } from '@/lib/page-header';
import { getFeaturedProjects, getProjects } from '@/lib/repositories/projects';
import { technologyLabel } from '@/lib/utils';
import { Container } from '@/components/ui/Container';
import { MetaList } from '@/components/ui/MetaList';
import { RevealImage } from '@/components/ui/RevealImage';
import { Section } from '@/components/ui/Section';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Tag } from '@/components/ui/Tag';
import { Reveal } from '@/components/motion/Reveal';

export async function SelectedWork() {
  const featuredWork = await getFeaturedProjects();
  const work = await getProjects();
  if (featuredWork.length === 0 && work.length === 0) return null;
  return (
    <Section id="work">
      <Container>
        <SectionHeader
          title="Selected work"
          intro="Foody Shopy shows end-to-end ownership. The internal wiki assistant shows how I connect AI to existing data, permissions, and team workflows."
        />

        {featuredWork.length > 0 && (
          <div className="mt-12 flex flex-col gap-12 lg:gap-24">
            {featuredWork.map((item, i) => {
              const reversed = i % 2 === 1;
              return (
                <Reveal key={item.slug} y={24}>
                  <article className="card site-grid items-center gap-y-6">
                    {/* Same destination as the title link, so it stays out of the tab order. */}
                    <Link
                      href={`/work/${item.slug}`}
                      {...pageHeaderData(projectHeader(item))}
                      tabIndex={-1}
                      aria-hidden="true"
                      className={
                        'card-frame relative block overflow-hidden rounded-lg border border-border bg-surface lg:col-span-7 ' +
                        (reversed ? 'lg:order-2 lg:col-start-6' : '')
                      }
                    >
                      <span className="image-well relative block aspect-[16/10]">
                        {/* The CMS only requires a title and slug; without an image the frame stays an empty well. */}
                        {item.image && (
                          <RevealImage
                            src={item.image}
                            alt={item.imageAlt}
                            fill
                            sizes="(max-width: 1023px) calc(100vw - 2.5rem), 746px"
                            className="object-cover dark:brightness-90"
                          />
                        )}
                      </span>
                      <span className="absolute left-4 top-4 whitespace-nowrap rounded-sm bg-bg px-2 py-1 font-mono text-label uppercase tracking-wider text-ink-muted">
                        Fig. {String(i + 1).padStart(2, '0')}
                      </span>
                    </Link>

                    <div className={'min-w-0 lg:col-span-5 ' + (reversed ? 'lg:order-1' : '')}>
                      <h3 className="text-balance font-display text-subheading text-ink [overflow-wrap:anywhere]">
                        <Link
                          href={`/work/${item.slug}`}
                          {...pageHeaderData(projectHeader(item))}
                          className="card-title tap-target relative inline-block"
                        >
                          {item.title}
                        </Link>
                      </h3>
                      <MetaList className="mt-2 font-mono text-label uppercase tracking-wider text-ink-muted">
                        <span>{item.year}</span>
                        <span className="text-accent">{item.category}</span>
                      </MetaList>
                      <p className="mt-4 max-w-measure text-body text-ink-secondary">
                        {item.summary}
                      </p>
                      <ul className="mt-6 flex flex-wrap gap-2">
                        {item.tech.slice(0, 5).map((t) => (
                          <li key={t}>
                            <Tag>{technologyLabel(t)}</Tag>
                          </li>
                        ))}
                      </ul>
                      <Link
                        href={`/work/${item.slug}`}
                        {...pageHeaderData(projectHeader(item))}
                        aria-label={`Read case study: ${item.title}`}
                        className="tap-target relative mt-6 inline-flex items-center gap-2 font-mono text-label uppercase tracking-wider text-ink transition-colors pointer:text-accent"
                      >
                        Read case study
                        <FiArrowRight className="arrow h-4 w-4" />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}

        {work.length > 0 && (
          <div className={featuredWork.length > 0 ? 'mt-24' : 'mt-12'}>
            <h3 className="font-display text-subheading text-ink">All projects</h3>
            <ul className="mt-6">
              {work.map((item, i) => (
                <li key={item.slug} className="site-grid group relative">
                  <Link
                    href={`/work/${item.slug}`}
                    {...pageHeaderData(projectHeader(item))}
                    className="site-subgrid items-baseline border-t border-border py-4 transition-colors pointer:text-accent"
                  >
                    <span className="col-span-1 row-start-1 font-mono text-label text-ink-muted lg:col-span-3">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="col-span-3 col-start-2 row-start-1 min-w-0 pr-6 text-body font-medium text-ink transition-colors [overflow-wrap:anywhere] group-pointer:text-accent sm:col-span-2 sm:col-start-2 lg:col-span-5 lg:col-start-4 lg:pr-0">
                      {item.title}
                    </span>
                    {/* Capped so a long category wraps instead of starving the title. The hover
                        preview takes this spot from lg, so the label steps aside. */}
                    <span className="row-start-1 hidden min-w-0 pr-6 text-right font-mono text-label text-ink-muted transition-opacity [overflow-wrap:anywhere] sm:col-span-1 sm:col-start-4 sm:block lg:col-span-3 lg:col-start-9 lg:pr-0 lg:group-pointer:opacity-0">
                      {item.category}
                    </span>
                    <FiArrowUpRight className="col-span-1 col-start-4 row-start-1 h-5 w-5 self-center justify-self-end text-ink-muted arrow arrow--out group-pointer:text-accent lg:col-start-12" />
                  </Link>
                  {item.image && (
                    <div className="image-well pointer-events-none absolute inset-x-0 top-1/2 z-10 hidden aspect-[16/10] -translate-y-1/2 overflow-hidden rounded border border-border bg-surface opacity-0 shadow-subtle transition-opacity group-pointer:opacity-100 lg:col-span-2 lg:col-start-10 lg:block">
                      <RevealImage src={item.image} alt="" fill sizes="196px" className="object-cover dark:brightness-90" />
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <div className="border-t border-border" />
          </div>
        )}
      </Container>
    </Section>
  );
}
