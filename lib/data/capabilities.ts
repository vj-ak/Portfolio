import type { CapabilityGroup } from '../types';

export const capabilities: CapabilityGroup[] = [
  {
    title: 'Systems & Backend',
    blurb: 'Designing services and data models that stay clear as they grow.',
    items: [
      'C#',
      '.NET Core',
      'ASP.NET Core',
      'Web API',
      'Entity Framework Core',
      'SQL Server',
      'RBAC & Auth',
    ],
  },
  {
    title: 'Web & Product',
    blurb: 'Building interfaces that make complex systems feel simple.',
    items: ['Angular', 'React', 'TypeScript', 'Component libraries', 'Accessibility'],
  },
  {
    title: 'Cloud & Delivery',
    blurb: 'Shipping reliably with automation instead of ceremony.',
    items: ['Microsoft Azure', 'Azure DevOps', 'Docker', 'CI/CD', 'Cosmos DB', 'MongoDB'],
  },
  {
    title: 'Applied AI',
    blurb: 'Putting language models to work with grounding and guardrails.',
    items: ['Azure OpenAI', 'Prompt engineering', 'Retrieval assistants', 'Governance'],
  },
];
