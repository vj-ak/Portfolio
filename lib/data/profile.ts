import type { Metric } from '../types';

// NOTE: Metrics below are drawn from real résumé outcomes where possible
// (e.g. the 30% release-cycle improvement). Replace or extend with published
// figures as they become shareable.
export const profile = {
  headline: [
    'I build software systems',
    'that hold up in production —',
    'and move the numbers that matter.',
  ],
  intro:
    'Software engineer working across backend architecture, web platforms, and applied AI. Four years turning ambiguous problems into systems teams can rely on.',
  availability: 'Open to select opportunities',
  meta: [
    { label: 'Role', value: 'Senior Associate Technology L1' },
    { label: 'Based in', value: 'Bangalore, IN' },
    { label: 'Focus', value: 'Systems · Web · AI' },
    { label: 'Since', value: '2022' },
  ],
  about: {
    lead: "I'm a software engineer based in Bangalore, currently building enterprise platforms at Publicis Sapient.",
    body: [
      'My work sits where architecture meets delivery — designing the backend, shaping the data model, and keeping what ships reliable under real load. I like the unglamorous parts: clear boundaries, sensible data, fast feedback loops, and code the next person can actually read.',
      "Over four years I've built role-based access systems, internal AI assistants, and DevOps tooling used by working teams. I try to leave every system simpler and better understood than I found it.",
    ],
    quote: 'Good systems are mostly good decisions, made early and written down.',
    facts: [
      { label: 'Currently', value: 'Publicis Sapient' },
      { label: 'Location', value: 'Bangalore, India' },
      { label: 'Focus', value: 'Backend · Web · Applied AI' },
      { label: 'Core stack', value: '.NET · Angular · React · Azure' },
      { label: 'Availability', value: 'Open to select work' },
    ],
  },
  metrics: [
    { value: '4+', label: 'Years shipping production software' },
    { value: '30%', label: 'Faster releases via CI/CD automation' },
    { value: '3', label: 'Enterprise platforms delivered' },
    { value: '2', label: 'Internal tools adopted across teams' },
  ] as Metric[],
};
