import type { ExperienceItem } from '../types';

export const experience: ExperienceItem[] = [
  {
    company: 'Publicis Sapient',
    client: 'H&M',
    role: 'Senior Associate Technology L1',
    period: 'Nov 2025 — Present',
    location: 'Bangalore, IN',
    type: 'Full-time',
    current: true,
    outcomes: [
      'Completed AI-focused training to build on my applied AI skills.',
      'Explored AI through hands-on experiments alongside client delivery.',
    ],
    clientPeriod: 'Dec 2025 — Present',
    clientOutcomes: [
      'Contributed to customer communication and market-enablement work, including a messaging platform migration and consent flows.',
      'Developed and supported integrations with .NET microservices, Azure Functions, and event-driven messaging, from testing through deployment.',
      'Monitored business-critical services, investigated complex integration issues, and supported data recovery improvements.',
      'Supported peak-season retail operations through Black Friday and Cyber Monday 2026.',
      'Contributed to technical design and code reviews, and worked across teams to resolve dependencies and deliver market requirements.',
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
