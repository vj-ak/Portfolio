import type { Credential, Award } from '../types';

export const certifications: Credential[] = [
  {
    title: 'Azure AI Cloud Developer Associate',
    issuer: 'Microsoft',
    badge: 'AI-200',
    credentialUrl: 'https://learn.microsoft.com/api/credentials/share/en-us/VijayAkashM-0322/6D724BE9E361CC28?sharingId=9718ECAC885B2682',
  },
  { title: 'GitHub Copilot', issuer: 'GitHub', badge: 'GH-300' },
  {
    title: 'Foundational C#',
    issuer: 'freeCodeCamp · Microsoft',
    credentialUrl: 'https://www.freecodecamp.org/certification/fcce3f1671b-b7ae-4fed-8b15-d6b54b70c388/foundational-c-sharp-with-microsoft',
  },
  {
    title: 'Azure Fundamentals',
    issuer: 'Microsoft',
    badge: 'AZ-900',
    credentialUrl: 'https://learn.microsoft.com/api/credentials/share/en-us/VijayAkashM-0322/48D11A9F074CCF0?sharingId=9718ECAC885B2682',
  },
  {
    title: 'Deep Learning',
    issuer: 'Internshala',
    credentialUrl: 'https://trainings.internshala.com/view_certificate/2D748638-D6DB-90CA-CDF0-A3093D7F581F/D28BC35B-8BDA-AB5F-DDE8-1F6EA13CFF68/',
  },
];

export const courses: Credential[] = [
  { title: 'Full-Stack .NET Architecture with C#', issuer: 'Udemy' },
  { title: 'SPA Development — Angular, ASP.NET, SQL Server', issuer: 'Udemy' },
  { title: 'Azure OpenAI with Prompt Engineering', issuer: 'Udemy' },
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
