import type { Credential, Award } from '../types';

export const certifications: Credential[] = [
  { title: 'Azure AI Cloud Developer Associate', issuer: 'Microsoft', badge: 'AI-200' },
  { title: 'GitHub Copilot', issuer: 'GitHub', badge: 'GH-300' },
  { title: 'Foundational C#', issuer: 'freeCodeCamp · Microsoft' },
  { title: 'Azure Fundamentals', issuer: 'Microsoft', badge: 'AZ-900' },
  { title: 'Full-Stack .NET Architecture with C#', issuer: 'Udemy' },
  { title: 'SPA Development — Angular, ASP.NET, SQL Server', issuer: 'Udemy' },
  { title: 'Azure OpenAI with Prompt Engineering', issuer: 'Udemy' },
  { title: 'Deep Learning', issuer: 'Internshala' },
];

export const awards: Award[] = [
  {
    title: 'Hero of the Moment',
    org: 'Decos Software Development',
    year: '2025',
    detail: 'Identified and implemented a key cost-saving initiative.',
  },
  {
    title: 'Shining Star Award',
    org: 'Decos Software Development',
    year: '2024',
    detail: 'Recognized for delivery quality and exceeding expectations.',
  },
];
