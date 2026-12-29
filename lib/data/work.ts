import type { WorkItem } from '../types';

// Impact statements are intentionally qualitative where precise figures are not
// yet publishable. Swap in measured metrics as they become shareable.
const aiWikiAssistant: WorkItem = {
  slug: 'ai-wiki-assistant',
  title: 'Internal AI Wiki Assistant',
  year: '2023',
  role: 'Backend & AI Integration',
  category: 'Applied AI',
  summary:
    'An Azure OpenAI assistant that lets employees query internal documents and verify answers against cited sources. Piloted with one team before a wider rollout.',
  tech: ['C#', 'ASP.NET Core', 'Angular', 'Azure OpenAI', 'Azure Blob Storage', 'Cosmos DB'],
  featured: true,
  image: '/images/projects/ai-wiki-cover.webp',
  imageAlt: 'Diagram of internal documents retrieved and turned into a cited answer',
  problem:
    'Internal knowledge lived across wikis, PDFs, and tribal memory. New joiners lost days hunting for answers that already existed somewhere.',
  challenge:
    'Make a language model answer from private company content — accurately and with sources — without leaking data or hallucinating confidently.',
  approach: [
    'Indexed internal documents into a searchable store and grounded every answer in retrieved passages.',
    'Wrapped Azure OpenAI behind a service layer that enforced prompts, citations, and access rules.',
    'Built an Angular chat surface with source links so people could verify, not just trust.',
  ],
  architecture: {
    summary:
      'Angular client → ASP.NET Core API → retrieval layer over indexed documents → Azure OpenAI, with Blob Storage for source files and Cosmos DB for conversation state.',
    diagram: {
      pipeline: [
        { kind: 'client', label: 'Angular chat UI', sub: 'Cited answers' },
        { kind: 'service', label: 'ASP.NET Core API', sub: 'Prompts · citations · access' },
        { kind: 'data', label: 'Retrieval layer', sub: 'Indexed documents' },
        { kind: 'ai', label: 'Azure OpenAI', sub: 'Grounded generation' },
      ],
      stores: [
        { label: 'Azure Blob Storage', sub: 'Source files' },
        { label: 'Cosmos DB', sub: 'Conversation state' },
      ],
    },
  },
  impact: [
    { value: 'Days → minutes', label: 'Time to find an internal answer' },
    { value: 'Cited sources', label: 'Every response traceable to a document' },
    { value: 'Lower load', label: 'Fewer repeat questions to senior engineers' },
  ],
  timeline: [
    { phase: 'Discovery', detail: 'Mapped sources and access rules' },
    { phase: 'Build', detail: 'Retrieval, API, and chat interface' },
    { phase: 'Rollout', detail: 'Piloted with one team, then widened' },
  ],
  lessons: [
    'Grounding and citations matter more than the choice of model.',
    'The hard part is access control and content quality, not the prompt.',
  ],
  screens: [
    {
      src: '/images/projects/ai-wiki-screen.webp',
      alt: 'AI wiki assistant conversation grounded in internal documents',
      caption: 'Conversational search, grounded in internal documentation.',
    },
  ],
};

export const work: WorkItem[] = [
  {
    slug: 'foody-shopy',
    title: 'Foody Shopy',
    year: '2026',
    role: 'Sole Engineer · End-to-End Delivery',
    category: 'Operations Platform',
    summary:
      'I built a production-ready food delivery platform, connecting customer ordering, restaurant fulfillment, rider updates, and admin operations in one system.',
    tech: ['.NET 10', 'Flutter', 'Next.js', 'PostgreSQL', 'RabbitMQ', 'Redis', 'SignalR', 'Razorpay'],
    featured: true,
    image: '/images/projects/foody-shopy-showcase.webp',
    imageAlt: 'Illustration of Foody Shopy customer ordering, rider route tracking, and the admin order queue',
    problem:
      'A food order crosses four views of the same job. Customers need confirmation, restaurants need to manage preparation, riders need status updates, and operators need to see where an order needs attention.',
    challenge:
      'Coordinate order state, permissions, payment, and real-time updates across the apps so each role sees and can act on the right information.',
    approach: [
      'Owned the architecture and implementation end to end, from the .NET backend and data model to the customer, restaurant, and rider apps and the admin portal.',
      'Modeled ordering and fulfillment as shared workflows, with role-specific APIs and interfaces for each handoff.',
      'Connected Razorpay payments, RabbitMQ background processing, and SignalR updates so payment and order status can reach the right surfaces.',
      'Validated a management workflow with 12 development-environment smoke checks and separate PostgreSQL integration tests. That evidence covers the tested workflow, not a platform-wide launch.',
    ],
    architecture: {
      summary:
        'Flutter apps and a Next.js admin portal use a shared ASP.NET Core API. PostgreSQL holds order data, Redis supports caching, RabbitMQ carries background work, and SignalR delivers live updates.',
      diagram: {
        pipeline: [
          { kind: 'client', label: 'Four app surfaces', sub: 'Customer, restaurant, rider, admin' },
          { kind: 'service', label: 'ASP.NET Core API', sub: 'Orders, payments, access' },
          { kind: 'data', label: 'RabbitMQ', sub: 'Asynchronous work' },
          { kind: 'service', label: 'Workers & SignalR', sub: 'Notifications and status updates' },
        ],
        stores: [
          { label: 'PostgreSQL', sub: 'Order data' },
          { label: 'Redis', sub: 'Cache and session data' },
        ],
      },
    },
    impact: [
      { value: 'Production-ready', label: 'Core food delivery platform, not a public launch claim' },
      { value: '4', label: 'Connected app surfaces built by one engineer' },
      { value: '12', label: 'Smoke checks for a management workflow in development' },
    ],
    timeline: [
      { phase: 'Design', detail: 'Mapped responsibilities and handoffs across all four roles' },
      { phase: 'Build', detail: 'Implemented the shared backend, apps, and service integrations' },
      { phase: 'Validate', detail: 'Prepared the core for production; tested zone-management increments separately' },
    ],
    lessons: [
      'When several teams act on the same order, a shared state model matters more than adding more screens.',
      'Separate what a smoke test proves from what only a live rollout can prove.',
    ],
  },
  aiWikiAssistant,
  {
    slug: 'notification-middleware',
    title: 'Back-in-Stock & Bag-Reminder Middleware',
    year: '2026',
    role: 'Backend & System Design',
    category: 'Systems Integration',
    summary:
      'Event-driven middleware that bridges commerce and notifications — capturing live user intent and inventory changes and turning them into back-in-stock and bag reminders for a large user base.',
    tech: ['C#', 'ASP.NET Core', 'Azure Service Bus', 'Azure Functions', 'Redis', 'Cosmos DB'],
    featured: true,
    image: '/images/projects/notification-middleware-cover.webp',
    imageAlt: 'Diagram of a commerce system feeding an event pipeline that delivers notifications',
    problem:
      'The commerce and notification platforms were separate systems. Shoppers wanted to be told when an item came back in stock and reminded about products left in their bag — but there was no reliable bridge, and it had to work for a very large user base without missing or duplicating messages.',
    challenge:
      'Capture live signals — user intent and inventory or price changes — from one system, transform them into the notification platform’s format, and deliver reliably under spiky, high-volume load.',
    approach: [
      'Modeled the integration as an event-driven pipeline: subscribe to inventory and user-intent events, normalize them, and enqueue work.',
      'Added deduplication and idempotency so a restock burst never fans out into duplicate messages.',
      'Transformed events into the notification schema and applied rate limiting and backpressure to protect both systems.',
      'Designed for horizontal scale with a durable queue, so traffic spikes buffer instead of dropping.',
    ],
    architecture: {
      summary:
        'Commerce and inventory events → ingestion API → normalize and transform → durable queue → dispatch workers → notification platform, with Redis for dedupe and rate limits and Cosmos DB for subscriptions.',
      diagram: {
        pipeline: [
          { kind: 'service', label: 'Commerce & Inventory', sub: 'Stock & intent events' },
          { kind: 'service', label: 'Ingestion API', sub: 'Normalize & validate' },
          { kind: 'service', label: 'Transform', sub: 'Map to notification schema' },
          { kind: 'data', label: 'Durable queue', sub: 'Buffer & retry' },
          { kind: 'service', label: 'Notification platform', sub: 'Delivery' },
        ],
        stores: [
          { label: 'Redis', sub: 'Dedupe & rate limits' },
          { label: 'Cosmos DB', sub: 'Subscriptions' },
        ],
      },
    },
    impact: [
      { value: 'Large-scale', label: 'Designed for a high-volume user base' },
      { value: 'No dropped events', label: 'Durable buffering absorbs spikes' },
      { value: 'Deduplicated', label: 'One message per user, per event' },
    ],
    timeline: [
      { phase: 'Design', detail: 'Event model and scaling strategy' },
      { phase: 'Build', detail: 'Ingestion, transform, and dispatch' },
      { phase: 'Harden', detail: 'Idempotency, backpressure, retries' },
    ],
    lessons: [
      'At scale, idempotency is not optional — restock bursts will duplicate without it.',
      'A durable queue turns a traffic spike into latency, not lost messages.',
    ],
  },
  {
    slug: 'event-ingestion-pipeline',
    title: 'Real-Time Event Ingestion Pipeline',
    year: '2026',
    role: 'Backend & System Design',
    category: 'Data Platform',
    summary:
      'A high-throughput pipeline that captures live user activity, buffers it safely, and transforms it into clean, queryable data for downstream systems.',
    tech: ['C#', 'ASP.NET Core', 'Azure Event Hubs', 'Azure Functions', 'Cosmos DB', 'Redis'],
    featured: true,
    image: '/images/projects/event-ingestion-cover.webp',
    imageAlt: 'Diagram of many events buffered, transformed, and stored for querying',
    problem:
      'User activity was high-volume and bursty. Downstream consumers needed clean, structured data, but writing events straight to the database could not keep up and dropped data under load.',
    challenge:
      'Ingest a firehose of events without losing them, transform them consistently, and make them available downstream — all within sensible latency and cost budgets.',
    approach: [
      'Put a streaming buffer in front so ingestion never blocks on the slowest consumer.',
      'Processed events in small, idempotent batches with checkpointing, so a failure replays cleanly.',
      'Normalized and enriched events into a consistent schema before persisting them.',
      'Partitioned the stream so throughput scales horizontally with the user base.',
    ],
    architecture: {
      summary:
        'Producers → partitioned event buffer → stream processors (batch, transform, enrich) → queryable read store, with Redis for enrichment lookups and checkpointing for reliable processing.',
      diagram: {
        pipeline: [
          { kind: 'client', label: 'Producers', sub: 'Live user activity' },
          { kind: 'data', label: 'Event buffer', sub: 'Partitioned stream' },
          { kind: 'service', label: 'Stream processors', sub: 'Batch · transform · enrich' },
          { kind: 'data', label: 'Read store', sub: 'Queryable data' },
        ],
        stores: [
          { label: 'Cosmos DB', sub: 'Persisted events' },
          { label: 'Redis', sub: 'Enrichment lookups' },
        ],
      },
    },
    impact: [
      { value: 'Firehose-safe', label: 'Buffering prevents dropped events' },
      { value: 'Horizontal scale', label: 'Throughput grows with partitions' },
      { value: 'Replayable', label: 'Checkpoints make failures recoverable' },
    ],
    timeline: [
      { phase: 'Design', detail: 'Partitioning and delivery guarantees' },
      { phase: 'Build', detail: 'Ingestion and stream processing' },
      { phase: 'Tune', detail: 'Throughput, cost, and checkpoints' },
    ],
    lessons: [
      'Buffer first: never let ingestion depend on the slowest consumer.',
      'Idempotent, checkpointed batches make "at least once" safe to live with.',
    ],
  },
  {
    slug: 'enterprise-management-dashboard',
    title: 'Enterprise Management Dashboard',
    year: '2024',
    role: 'Full-stack, backend-led',
    category: 'Platform',
    summary:
      'A control room for enterprise resources — real-time data, roles, and reporting in one place.',
    tech: ['C#', '.NET Core', 'Angular', 'SQL Server', 'Chart.js', 'Docker'],
    featured: true,
    image: '/images/projects/enterprise-dashboard-cover.webp',
    imageAlt: 'Composite of dashboard KPI tiles, a bar chart and a data table',
    problem:
      'Teams managed resources across disconnected tools and spreadsheets, with no shared source of truth and no consistent access control.',
    challenge:
      'Unify fragmented workflows into one performant dashboard without drowning users in complexity.',
    approach: [
      'Designed a role-based access model so each team saw exactly what it should.',
      'Built REST APIs on .NET Core over a normalized SQL schema built for reporting.',
      'Added real-time visualizations and exportable reports for decision-makers.',
    ],
    architecture: {
      summary:
        'Angular SPA → .NET Core Web API → SQL Server, containerized with Docker, with a charting layer for live metrics.',
      diagram: {
        pipeline: [
          { kind: 'client', label: 'Angular SPA', sub: 'Role-aware views' },
          { kind: 'service', label: '.NET Core Web API', sub: 'REST · RBAC' },
          { kind: 'data', label: 'SQL Server', sub: 'Normalized schema' },
        ],
        stores: [
          { label: 'Chart.js', sub: 'Live visualizations' },
          { label: 'Docker', sub: 'Containerized deploy' },
        ],
      },
    },
    impact: [
      { value: 'One source of truth', label: 'Replaced scattered spreadsheets' },
      { value: 'Role-based access', label: 'The right data to the right team' },
      { value: 'Live reporting', label: 'Decisions on current numbers' },
    ],
    timeline: [
      { phase: 'Model', detail: 'Data model and access design' },
      { phase: 'Build', detail: 'APIs, dashboard, and reporting' },
      { phase: 'Harden', detail: 'Performance and containerized deploy' },
    ],
    lessons: [
      'A clear data model is worth more than any amount of UI polish.',
      'RBAC designed early avoids painful retrofits later.',
    ],
    screens: [
      {
        src: '/images/projects/enterprise-dashboard-screen.webp',
        alt: 'Enterprise dashboard with resource charts and tables',
        caption: 'A single, role-aware view over enterprise resources.',
      },
    ],
  },
  {
    slug: 'customer-communication-modernization',
    title: 'Customer Communication Modernization',
    year: '2026',
    role: 'Backend & Integrations',
    category: 'Systems Integration',
    summary:
      'Helping a global retail client modernize how it reaches customers, from a messaging platform migration and market-specific consent to production support in peak season.',
    tech: ['.NET', 'Microservices', 'Cloud integration', 'Event messaging'],
    featured: false,
    image: '/images/projects/customer-communication-cover.webp',
    imageAlt: 'Diagram of a customer message passing a consent check before it reaches three markets',
    problem:
      'Customer communication runs through several connected services, and each market has its own requirements for contacting customers and recording their consent.',
    challenge:
      'Support the platform migration and new market requirements while business-critical communication keeps running through periods of high demand.',
    approach: [
      'Supported the migration and its communication flows through development, testing, and rollout.',
      'Helped translate market-specific consent requirements into tested and deployed workflows.',
      'Monitored services, investigated integration failures, and supported issue resolution and data recovery.',
      'Supported production operations through Black Friday and Cyber Monday 2026.',
    ],
    impact: [
      { value: 'Tested & deployed', label: 'Market requirements turned into working flows' },
      { value: 'Peak-season support', label: 'Continuity of business-critical operations' },
    ],
  },
  {
    slug: 'devops-issue-insights',
    title: 'DevOps Issue Insights',
    year: '2023',
    role: 'Backend & Integrations',
    category: 'Developer Tooling',
    summary: 'Aggregated issue data from across tools into trends teams could act on.',
    tech: ['C#', 'ASP.NET Core', 'Azure DevOps API', 'Azure', 'Docker'],
    featured: false,
    image: '/images/projects/devops-insights-cover.webp',
    imageAlt: 'Rising trend line beside an aggregated list of issues',
    problem:
      'Issue-tracking data lived in silos. Teams had no easy way to see trends or report on them without manual roll-ups.',
    challenge:
      'Pull consistent signal from multiple sources and turn it into reporting people actually used.',
    approach: [
      'Integrated the Azure DevOps API and normalized issue data across projects.',
      'Automated recurring reports and trend analysis.',
      'Exposed the results through a focused, readable dashboard.',
    ],
    architecture: {
      summary:
        'ASP.NET Core services pull from the Azure DevOps API → aggregation layer → dashboard, containerized with Docker.',
      diagram: {
        pipeline: [
          { kind: 'data', label: 'Azure DevOps API', sub: 'Issue sources' },
          { kind: 'service', label: 'ASP.NET Core services', sub: 'Normalize · aggregate' },
          { kind: 'data', label: 'Insights store', sub: 'Trends' },
          { kind: 'client', label: 'Dashboard', sub: 'Reports' },
        ],
        stores: [{ label: 'Docker', sub: 'Containerized' }],
      },
    },
    impact: [
      { value: 'Automated reporting', label: 'Replaced manual roll-ups' },
      { value: 'Visible trends', label: 'Signal instead of scattered tickets' },
    ],
    timeline: [
      { phase: 'Integrate', detail: 'Azure DevOps API and normalization' },
      { phase: 'Analyze', detail: 'Aggregation and trend reporting' },
    ],
    lessons: ['Integrations are mostly data cleaning — plan for it.'],
    screens: [
      {
        src: '/images/projects/devops-insights-screen.webp',
        alt: 'DevOps issue insights dashboard',
        caption: 'Issue signal, aggregated into something teams can act on.',
      },
    ],
  },
  {
    slug: 'portfolio-monograph',
    title: 'This Portfolio',
    year: '2026',
    role: 'Design & Engineering',
    category: 'Personal',
    summary: 'An editorial portfolio with its own small CMS, built for speed and clarity.',
    tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'SQLite', 'Drizzle ORM', 'Framer Motion'],
    featured: false,
    image: '/images/projects/portfolio-monograph.webp',
    imageAlt: 'Editorial monograph-style portfolio homepage',
    links: {
      github: 'https://github.com/vj-ak/Portfolio.git',
      live: 'https://vijayakash.com',
    },
    problem:
      'A previous version leaned on trends — gradients, glass, and motion — that said little about the work.',
    challenge: 'Design something calm and editorial that loads instantly and reads like a monograph.',
    approach: [
      'Rebuilt on Next.js with a small SQLite-backed CMS, so projects and posts are edited in the browser and go live on save.',
      'Set a typographic system and a restrained, warm palette with light and dark modes.',
      'Kept motion purposeful and fully respectful of reduced-motion preferences.',
    ],
    architecture: {
      summary:
        "Next.js App Router on a standalone Node server, rendering each page from SQLite through Drizzle, with a token-driven Tailwind system and Framer Motion's animation code loaded on demand.",
      diagram: {
        pipeline: [
          { kind: 'client', label: 'Next.js App Router', sub: 'Rendered per request' },
          { kind: 'service', label: 'Admin CMS', sub: 'Projects, posts, media' },
          { kind: 'data', label: 'SQLite', sub: 'Drizzle ORM' },
        ],
        stores: [{ label: 'Media library', sub: 'Uploaded images' }],
      },
    },
    impact: [
      { value: 'Live on save', label: 'Edits publish without a rebuild' },
      { value: 'Light & dark', label: 'Accessible in both themes' },
    ],
    lessons: ['Restraint reads as confidence.'],
  },
];

export const featuredWork = work.filter((w) => w.featured);

export function getWork(slug: string): WorkItem | undefined {
  return work.find((w) => w.slug === slug);
}
