-- Studio-edited text is left alone: only the previous defaults are replaced.
UPDATE experience
SET period = 'Nov 2025 — Present', updated_at = unixepoch() * 1000
WHERE company = 'Publicis Sapient' AND period = '2025 — Present';
--> statement-breakpoint
UPDATE experience
SET outcomes = '["Contributed to customer communication and market-enablement work for a global retail client, including a messaging platform migration and consent flows.","Developed and supported integrations with .NET microservices, Azure Functions, and event-driven messaging, from testing through deployment.","Monitored business-critical services, investigated complex integration issues, and supported data recovery improvements.","Supported peak-season retail operations through Black Friday and Cyber Monday 2026.","Contributed to technical design and code reviews, and worked across teams to resolve dependencies."]', updated_at = unixepoch() * 1000
WHERE company = 'Publicis Sapient'
  AND json(outcomes) = json('["Designed event-driven middleware connecting commerce and notification systems for a large user base.","Built high-throughput ingestion and transformation pipelines with durable buffering and idempotency.","Shaped microservice boundaries and delivery guarantees for scalability and resilience.","Contributed to technical design and code reviews across cross-functional teams."]');
--> statement-breakpoint
UPDATE projects
SET sort_order = sort_order + 1
WHERE sort_order > (SELECT sort_order FROM projects WHERE slug = 'enterprise-management-dashboard')
  AND NOT EXISTS (SELECT 1 FROM projects WHERE slug = 'customer-communication-modernization');
--> statement-breakpoint
INSERT INTO projects (
  slug, title, year, role, category, summary, tech, featured, image, image_alt,
  problem, challenge, approach, impact, sort_order, created_at, updated_at
)
SELECT
  'customer-communication-modernization', 'Customer Communication Modernization', '2026', 'Backend & Integrations', 'Systems Integration',
  'Helping a global retail client modernize how it reaches customers, from a messaging platform migration and market-specific consent to production support in peak season.',
  '[".NET","Microservices","Cloud integration","Event messaging"]', 0,
  '/images/projects/customer-communication-cover.webp',
  'Diagram of a customer message passing a consent check before it reaches three markets',
  'Customer communication runs through several connected services, and each market has its own requirements for contacting customers and recording their consent.',
  'Support the platform migration and new market requirements while business-critical communication keeps running through periods of high demand.',
  '["Supported the migration and its communication flows through development, testing, and rollout.","Helped translate market-specific consent requirements into tested and deployed workflows.","Monitored services, investigated integration failures, and supported issue resolution and data recovery.","Supported production operations through Black Friday and Cyber Monday 2026."]',
  '[{"value":"Tested & deployed","label":"Market requirements turned into working flows"},{"value":"Peak-season support","label":"Continuity of business-critical operations"}]',
  COALESCE(
    (SELECT sort_order + 1 FROM projects WHERE slug = 'enterprise-management-dashboard'),
    (SELECT MAX(sort_order) + 1 FROM projects)
  ),
  unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM projects)
  AND NOT EXISTS (SELECT 1 FROM projects WHERE slug = 'customer-communication-modernization');
--> statement-breakpoint
INSERT INTO skills (name, category, sort_order, created_at, updated_at)
SELECT 'Microservices', 'Backend', (SELECT MAX(sort_order) + 1 FROM skills), unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM skills)
  AND NOT EXISTS (SELECT 1 FROM skills WHERE lower(trim(name)) = 'microservices');
--> statement-breakpoint
INSERT INTO skills (name, category, sort_order, created_at, updated_at)
SELECT 'Azure Functions', 'Cloud & DevOps', (SELECT MAX(sort_order) + 1 FROM skills), unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM skills)
  AND NOT EXISTS (SELECT 1 FROM skills WHERE lower(trim(name)) = 'azure functions');
--> statement-breakpoint
INSERT INTO skills (name, category, sort_order, created_at, updated_at)
SELECT 'Google Cloud', 'Cloud & DevOps', (SELECT MAX(sort_order) + 1 FROM skills), unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM skills)
  AND NOT EXISTS (SELECT 1 FROM skills WHERE lower(trim(name)) = 'google cloud');
--> statement-breakpoint
INSERT INTO skills (name, category, sort_order, created_at, updated_at)
SELECT 'Solace', 'Backend', (SELECT MAX(sort_order) + 1 FROM skills), unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM skills)
  AND NOT EXISTS (SELECT 1 FROM skills WHERE lower(trim(name)) = 'solace');
--> statement-breakpoint
UPDATE capability_groups
SET items = json_insert(items, '$[#]', 'Microservices'), updated_at = unixepoch() * 1000
WHERE lower(trim(title)) = 'systems & backend'
  AND NOT EXISTS (
    SELECT 1 FROM json_each(capability_groups.items) WHERE lower(trim(value)) = 'microservices'
  );
--> statement-breakpoint
UPDATE capability_groups
SET items = json_insert(items, '$[#]', 'Event-driven integration'), updated_at = unixepoch() * 1000
WHERE lower(trim(title)) = 'systems & backend'
  AND NOT EXISTS (
    SELECT 1 FROM json_each(capability_groups.items) WHERE lower(trim(value)) = 'event-driven integration'
  );
--> statement-breakpoint
UPDATE capability_groups
SET items = json_insert(items, '$[#]', 'Azure Functions'), updated_at = unixepoch() * 1000
WHERE lower(trim(title)) = 'cloud & delivery'
  AND NOT EXISTS (
    SELECT 1 FROM json_each(capability_groups.items) WHERE lower(trim(value)) = 'azure functions'
  );
--> statement-breakpoint
UPDATE capability_groups
SET items = json_insert(items, '$[#]', 'Google Cloud'), updated_at = unixepoch() * 1000
WHERE lower(trim(title)) = 'cloud & delivery'
  AND NOT EXISTS (
    SELECT 1 FROM json_each(capability_groups.items) WHERE lower(trim(value)) = 'google cloud'
  );
--> statement-breakpoint
UPDATE capability_groups
SET items = json_insert(items, '$[#]', 'Production monitoring'), updated_at = unixepoch() * 1000
WHERE lower(trim(title)) = 'cloud & delivery'
  AND NOT EXISTS (
    SELECT 1 FROM json_each(capability_groups.items) WHERE lower(trim(value)) = 'production monitoring'
  );
