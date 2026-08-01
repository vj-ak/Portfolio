import Image from 'next/image';
import Link from 'next/link';
import { FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import { getFeaturedProjects, getProjects } from '@/lib/repositories/projects';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Tag } from '@/components/ui/Tag';
import { Reveal } from '@/components/motion/Reveal';

export async function SelectedWork() {
  const featuredWork = await getFeaturedProjects();
  const work = await getProjects();
  return (
    <section id="work" className="scroll-mt-24 py-24 lg:py-32">
      <Container>
        <SectionHeader
          num="02"
          title="Selected work"
          intro="A few systems I've designed and shipped. Each is written up as a short case study — problem, approach, and what changed."
        />

        <div className="mt-20 flex flex-col gap-24 lg:gap-32">
          {featuredWork.map((item, i) => {
            const reversed = i % 2 === 1;
            return (
              <Reveal key={item.slug} y={24}>
                <article className="group grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
                  <Link
                    href={`/work/${item.slug}`}
                    className={
                      'relative block overflow-hidden rounded-lg border border-border bg-surface lg:col-span-7 ' +
                      (reversed ? 'lg:order-2 lg:col-start-6' : '')
                    }
                    aria-label={`Read case study: ${item.title}`}
                  >
                    <span className="relative block aspect-[16/10]">
                      <Image
                        src={item.image}
                        alt={item.imageAlt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 700px"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </span>
                    <span className="absolute left-4 top-4 font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
                      Fig. {String(i + 1).padStart(2, '0')}
                    </span>
                  </Link>

                  <div className={'lg:col-span-5 ' + (reversed ? 'lg:order-1' : '')}>
                    <div className="flex items-center gap-3 font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
                      <span>{item.year}</span>
                      <span aria-hidden>·</span>
                      <span className="text-accent">{item.category}</span>
                    </div>
                    <h3 className="mt-4 font-display text-h2 text-ink">
                      <Link
                        href={`/work/${item.slug}`}
                        className="transition-colors hover:text-accent"
                      >
                        {item.title}
                      </Link>
                    </h3>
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
                      aria-label={`Read case study: ${item.title}`}
                      className="mt-8 inline-flex items-center gap-2 font-mono text-caption uppercase tracking-wider text-ink transition-colors hover:text-accent"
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

        <div className="mt-24">
          <h3 className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
            All projects
          </h3>
          <ul className="mt-6">
            {work.map((item, i) => (
              <li key={item.slug} className="group relative">
                <Link
                  href={`/work/${item.slug}`}
                  className="flex items-baseline gap-4 border-t border-border py-5 transition-colors hover:text-accent sm:gap-8"
                >
                  <span className="font-mono text-caption text-ink-muted">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="flex-1 font-display text-h3 text-ink transition-colors group-hover:text-accent">
                    {item.title}
                  </span>
                  <span className="hidden font-mono text-caption text-ink-muted sm:block">
                    {item.category}
                  </span>
                  <FiArrowUpRight className="h-5 w-5 text-ink-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                </Link>
                <div className="pointer-events-none absolute right-14 top-1/2 z-10 hidden aspect-[16/10] w-48 -translate-y-1/2 scale-95 overflow-hidden rounded border border-border opacity-0 shadow-subtle transition-all duration-300 ease-out group-hover:scale-100 group-hover:opacity-100 lg:block">
                  <Image src={item.image} alt="" fill sizes="192px" className="object-cover" />
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-border" />
        </div>
      </Container>
    </section>
  );
}
