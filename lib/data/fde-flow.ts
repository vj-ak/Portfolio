export type FlowStep = {
  id: 'discover' | 'scope' | 'build' | 'integrate' | 'pilot' | 'operate';
  title: string;
  detail: string;
  actions: string[];
  /** What the team has once the step is done. */
  outcome: string;
};

/** The forward-deployed way of working, in order. The last step leads back to the first. */
export const fdeFlow: FlowStep[] = [
  {
    id: 'discover',
    title: 'Discover',
    detail: 'Learn how the team works before proposing anything.',
    actions: [
      'Talk to the people who do the work',
      'Map data sources, owners, and access rules',
      'Find where time is lost or answers get stuck',
    ],
    outcome: 'A shared view of the real problem',
  },
  {
    id: 'scope',
    title: 'Scope',
    detail: 'Agree on the one problem worth solving first.',
    actions: [
      'Define each role’s part and the handoffs',
      'Agree what a good answer looks like',
      'Set the limits: data, security, and cost',
    ],
    outcome: 'A small plan with a clear finish line',
  },
  {
    id: 'build',
    title: 'Build',
    detail: 'Make a working version people can check.',
    actions: [
      'Ground AI answers in trusted documents',
      'Show the source behind every answer',
      'Build the APIs and interface around it',
    ],
    outcome: 'A working version to try, not a slide deck',
  },
  {
    id: 'integrate',
    title: 'Integrate',
    detail: 'Fit it into the systems already in place.',
    actions: [
      'Connect existing APIs, events, and data',
      'Respect current roles and permissions',
      'Handle retries, duplicates, and failures',
    ],
    outcome: 'Part of the workflow, not another tool',
  },
  {
    id: 'pilot',
    title: 'Pilot',
    detail: 'Start with one team and real work.',
    actions: [
      'Release through automated pipelines',
      'Watch how people use it and where it fails',
      'Fix the gaps before widening access',
    ],
    outcome: 'Evidence that it’s ready for more teams',
  },
  {
    id: 'operate',
    title: 'Operate',
    detail: 'Keep it dependable once people rely on it.',
    actions: [
      'Monitor services and trace failures',
      'Recover data when something breaks',
      'Document it and hand it over clearly',
    ],
    outcome: 'A system the team can trust and run',
  },
];

export const fdeLoop = 'What I learn in production shapes the next round';
