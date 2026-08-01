export type Skill = { name: string; category: string };

// Flat skill/tech list shown in the marquee; category groups them in the admin.
export const skills: Skill[] = [
  { name: 'C#', category: 'Languages' },
  { name: 'TypeScript', category: 'Languages' },
  { name: 'JavaScript', category: 'Languages' },
  { name: 'SQL', category: 'Languages' },
  { name: '.NET Core', category: 'Backend' },
  { name: 'ASP.NET Core', category: 'Backend' },
  { name: 'Web API', category: 'Backend' },
  { name: 'Entity Framework Core', category: 'Backend' },
  { name: 'RBAC & Auth', category: 'Backend' },
  { name: 'React', category: 'Frontend' },
  { name: 'Angular', category: 'Frontend' },
  { name: 'Next.js', category: 'Frontend' },
  { name: 'Tailwind CSS', category: 'Frontend' },
  { name: 'Accessibility', category: 'Frontend' },
  { name: 'Microsoft Azure', category: 'Cloud & DevOps' },
  { name: 'Azure DevOps', category: 'Cloud & DevOps' },
  { name: 'Docker', category: 'Cloud & DevOps' },
  { name: 'CI/CD', category: 'Cloud & DevOps' },
  { name: 'SQL Server', category: 'Data' },
  { name: 'Cosmos DB', category: 'Data' },
  { name: 'MongoDB', category: 'Data' },
  { name: 'Azure OpenAI', category: 'Applied AI' },
  { name: 'Prompt Engineering', category: 'Applied AI' },
  { name: 'Retrieval (RAG)', category: 'Applied AI' },
];
