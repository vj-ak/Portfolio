import Link from 'next/link';
import { FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import { pageHeaderData, projectHeader } from '@/lib/page-header';
import { getFeaturedProjects, getProjects } from '@/lib/repositories/projects';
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
          intro="A few systems I've designed and shipped. Each is written up as a short case study — problem, approach, and what changed."
        />

        {featuredWork.length > 0 && (
          <div className="mt-16 flex flex-col gap-16 lg:gap-24">
            {featuredWork.map((item, i) => {
              const reversed = i % 2 === 1;
              return (
                <Reveal key={item.slug} y={24}>
                  <article className="group grid items-center gap-8 lg:grid-cols-12">
                    {/* Same destination as the title link, so it stays out of the tab order. */}
                    <Link
                      href={`/work/${item.slug}`}
                      {...pageHeaderData(projectHeader(item))}
                      tabIndex={-1}
                      aria-hidden="true"
                      className={
                        'relative block overflow-hidden rounded-lg border border-border bg-surface lg:col-span-7 ' +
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
                            sizes="(max-width: 1024px) calc(100vw - 3rem), 700px"
                            className="object-cover transition-[transform,opacity] duration-700 ease-out group-hover:scale-[1.03] dark:brightness-90"
                          />
                        )}
                      </span>
                      <span className="absolute left-4 top-4 whitespace-nowrap rounded-sm bg-bg px-1.5 py-0.5 font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
                        Fig. {String(i + 1).padStart(2, '0')}
                      </span>
                    </Link>

                    <div className={'min-w-0 lg:col-span-5 ' + (reversed ? 'lg:order-1' : '')}>
                      <h3 className="font-display text-title text-ink">
                        <Link
                          href={`/work/${item.slug}`}
                          {...pageHeaderData(projectHeader(item))}
                          className="tap-target relative inline-block transition-colors hover:text-accent"
                        >
                          {item.title}
                        </Link>
                      </h3>
                      <MetaList className="mt-3 font-mono text-eyebrow uppercase text-ink-muted">
                        <span>{item.year}</span>
                        <span className="text-accent">{item.category}</span>
                      </MetaList>
                      <p className="mt-4 max-w-measure text-lead text-ink-secondary">
                        {item.summary}
                      </p>
                      <ul className="mt-6 flex flex-wrap gap-2">
                        {item.tech.slice(0, 5).map((t) => (
                          <li key={t}>
                            <Tag>{t}</Tag>
                          </li>
                        ))}
                      </ul>
                      <Link
                        href={`/work/${item.slug}`}
                        {...pageHeaderData(projectHeader(item))}
                        aria-label={`Read case study: ${item.title}`}
                        className="tap-target relative mt-8 inline-flex items-center gap-2 font-mono text-caption uppercase tracking-wider text-ink transition-colors hover:text-accent"
                      >
                        Read case study
                        <FiArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}

        {work.length > 0 && (
          <div className={featuredWork.length > 0 ? 'mt-24 lg:mt-32' : 'mt-16'}>
            <h3 className="font-display text-h3 text-ink">All projects</h3>
            <ul className="mt-6">
              {work.map((item, i) => (
                <li key={item.slug} className="group relative">
                  <Link
                    href={`/work/${item.slug}`}
                    {...pageHeaderData(projectHeader(item))}
                    className="flex items-baseline gap-4 border-t border-border py-5 transition-colors hover:text-accent sm:gap-8"
                  >
                    <span className="font-mono text-caption text-ink-muted">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 flex-1 font-display text-h3 text-ink transition-colors [overflow-wrap:anywhere] group-hover:text-accent">
                      {item.title}
                    </span>
                    {/* Capped so a long category wraps instead of starving the title. The hover
                        preview takes this spot from lg, so the label steps aside. */}
                    <span className="hidden min-w-0 max-w-[14rem] text-right font-mono text-caption text-ink-muted transition-opacity duration-300 [overflow-wrap:anywhere] sm:block lg:group-hover:opacity-0">
                      {item.category}
                    </span>
                    <FiArrowUpRight className="h-5 w-5 shrink-0 text-ink-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                  </Link>
                  {item.image && (
                    <div className="image-well pointer-events-none absolute right-14 top-1/2 z-10 hidden aspect-[16/10] w-44 -translate-y-1/2 scale-95 overflow-hidden rounded border border-border bg-surface opacity-0 shadow-subtle transition-all duration-300 ease-out group-hover:scale-100 group-hover:opacity-100 lg:block">
                      <RevealImage src={item.image} alt="" fill sizes="176px" className="object-cover dark:brightness-90" />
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
