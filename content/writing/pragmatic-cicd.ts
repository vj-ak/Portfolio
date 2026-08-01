import type { Post } from '@/lib/types';

export const pragmaticCicd: Post = {
  id: 6,
  slug: 'pragmatic-cicd-release-cycles',
  title: 'Cutting Release Cycles by 30%: A Pragmatic CI/CD Story',
  excerpt:
    'No magic tools — just a few deliberate decisions about what to automate first and where feedback loops actually matter.',
  date: 'Jun 12, 2026',
  isoDate: '2026-06-12T09:00:00.000Z',
  pinned: false,
  tags: ['DevOps', 'CI/CD', 'Azure'],
  image: '/assets/blogs/pragmatic-cicd.webp',
  content: `<p class="blog-intro">We cut our release cycle by about a third. There was no silver-bullet tool — just a handful of decisions about what to automate first and where feedback actually mattered.</p>

<p>Here is the shape of it, minus the company specifics.</p>

<h3><span class="blog-serial">01.</span> Automate the feedback loop before the deploy</h3>
<p>The temptation is to automate deployment first because it feels impressive. But the slowest part of most teams is finding out something broke. Get <span class="blog-highlight">build and tests</span> fast and automatic first; the fancy deploy can wait a week.</p>
<pre><code>stages:
  - stage: verify          # fast feedback first
    jobs:
      - job: build_test
        steps:
          - script: dotnet build -c Release
          - script: dotnet test --no-build
  - stage: deploy          # single path to production
    dependsOn: verify
    condition: succeeded()</code></pre>

<h3><span class="blog-serial">02.</span> Make the pipeline the only road to production</h3>
<p>If there is a manual back door, people use it under pressure, and your pipeline slowly becomes a lie. One path in — gated and observable — so the pipeline stays the source of truth about what actually shipped.</p>

<h3><span class="blog-serial">03.</span> Keep builds boring and reproducible</h3>
<p>A build that passes on your machine and fails in CI is a tax you pay every day. Pin versions, cache deliberately, and make the same command work locally and in the pipeline. <span class="blog-highlight">Boring is fast.</span></p>

<h3><span class="blog-serial">04.</span> Ship small, ship often</h3>
<p>Large releases hide risk and multiply rollback pain. Smaller changes are easier to test, review, and revert. Frequency is not recklessness — it is how you make each change cheap to reason about.</p>

<h3><span class="blog-serial">05.</span> Measure the cycle, not the ceremony</h3>
<p>Track the time from commit to production and the rate of failed changes. Those two numbers tell you more than any stand-up. Optimize them and the "30%" takes care of itself.</p>

<blockquote>CI/CD is not really about tools. It is about shortening the distance between a decision and its consequences.</blockquote>`,
};
