import type { ExperienceItem } from '../types';

export const experience: ExperienceItem[] = [
  {
    company: 'Publicis Sapient',
    role: 'Senior Associate Technology L1',
    period: '2025 — Present',
    location: 'Bangalore, IN',
    type: 'Full-time',
    current: true,
    outcomes: [
      'Designed event-driven middleware connecting commerce and notification systems for a large user base.',
      'Built high-throughput ingestion and transformation pipelines with durable buffering and idempotency.',
      'Shaped microservice boundaries and delivery guarantees for scalability and resilience.',
      'Contributed to technical design and code reviews across cross-functional teams.',
    ],
  },
  {
    company: 'Decos Software Development',
    role: 'Software Engineer',
    period: '2024 — 2025',
    location: 'Pune, IN',
    type: 'Full-time',
    outcomes: [
      'Designed a role-based access system with ASP.NET Core and Entity Framework Core.',
      'Built a real-time Angular admin surface for users, roles, and permissions.',
      'Cut release cycles by ~30% with Azure DevOps CI/CD pipelines.',
      'Secured REST APIs with JWT-based authentication.',
    ],
  },
  {
    company: 'Decos Software Development',
    role: 'Associate Software Engineer',
    period: '2022 — 2023',
    location: 'Pune, IN',
    type: 'Full-time',
    outcomes: [
      'Built a generative-AI wiki assistant on Azure OpenAI, integrated with internal systems.',
      'Delivered a DevOps insights dashboard on top of the Azure DevOps API.',
      'Contributed modular .NET Core and Angular components, plus backend optimization and tests.',
    ],
  },
  {
    company: 'Ask Technology',
    role: 'Software Programmer',
    period: '2022',
    location: 'Chennai, IN',
    type: 'Internship',
    outcomes: [
      'Contributed to backend development in C# and .NET.',
      'Wrote test cases and supported debugging and performance work.',
    ],
  },
];
