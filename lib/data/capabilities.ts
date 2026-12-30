import type { CapabilityGroup } from '../types';

export const capabilities: CapabilityGroup[] = [
  {
    title: 'Applied AI',
    blurb: 'Ground answers in trusted documents, show the sources, and respect existing access rules.',
    items: ['Azure OpenAI', 'Prompt engineering', 'Retrieval assistants', 'Governance', 'Agentic AI Apps', 'Microsoft Copilot'],
  },
  {
    title: 'Systems & Backend',
    blurb: 'Connect existing systems through clear APIs, data models, and permissions.',
    items: [
      'C#',
      '.NET Core',
      'ASP.NET Core',
      'Web API',
      'Entity Framework Core',
      'SQL Server',
      'RBAC & Auth',
      'Microservices',
      'Event-driven integration',
    ],
  },
  {
    title: 'Web & Product',
    blurb: 'Give each role a clear interface for the work it needs to do.',
    items: ['Angular', 'React', 'TypeScript', 'Component libraries', 'Accessibility'],
  },
  {
    title: 'Cloud & Delivery',
    blurb: 'Automate releases and make the system easier to operate after handoff.',
    items: [
      'Microsoft Azure',
      'Azure DevOps',
      'Docker',
      'CI/CD',
      'Cosmos DB',
      'MongoDB',
      'Azure Functions',
      'Google Cloud',
      'Production monitoring',
    ],
  },
];
