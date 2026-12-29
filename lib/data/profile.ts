import type { Metric } from '../types';

// NOTE: Metrics below are drawn from real résumé outcomes where possible
// (e.g. the 30% release-cycle improvement). Replace or extend with published
// figures as they become shareable. `{live}`, `{years}` and `{experience}` are worked
// out from CAREER_START (lib/career.ts).
export const profile = {
  headline: [
    'I build AI that fits',
    'the way teams work.',
  ],
  intro:
    'I build grounded AI assistants and the software around them: APIs, data integrations, and interfaces that fit existing systems.',
  availability: 'Open to AI Forward Deployed Engineer roles',
  meta: [
    { label: 'Role', value: 'Senior Associate Technology L1' },
    { label: 'Based in', value: 'Bangalore, IN' },
    { label: 'Focus', value: 'Applied AI · Integrations' },
    { label: 'Experience', value: '{experience}' },
  ],
  about: {
    lead: 'A useful answer is only one part of a working system.',
    body: [
      "I'm a software engineer at Publicis Sapient in Bangalore. My work spans event-driven commerce integrations, operational tooling, and a grounded Azure OpenAI assistant that lets employees verify answers against internal documents.",
      'Foody Shopy shows how I work across an entire system. As the sole engineer, I took the core food delivery platform from design to production readiness, connecting customer ordering, restaurant operations, rider updates, and admin tools.',
    ],
    quote: 'Good systems are mostly good decisions, made early and written down.',
    facts: [
      { label: 'Currently', value: 'Publicis Sapient' },
      { label: 'Location', value: 'Bangalore, India' },
      { label: 'Focus', value: 'Applied AI · Integrations' },
      { label: 'Core stack', value: '.NET · Angular · React · Azure' },
      { label: 'Career started', value: '23 Aug 2022' },
      { label: 'Tech knowledge', value: 'Since 2018' },
      { label: 'Availability', value: 'Open to AI FDE roles' },
    ],
  },
  metrics: [
    { value: '{live}', label: 'Years shipping production software' },
    { value: '30%', label: 'Faster releases via CI/CD automation' },
    { value: '3', label: 'Enterprise platforms delivered' },
    { value: '2', label: 'Internal tools adopted across teams' },
  ] as Metric[],
};
