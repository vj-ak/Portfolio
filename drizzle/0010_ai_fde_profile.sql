-- Fresh databases get the complete ordered project list from the application seed.
INSERT INTO projects (
  slug, title, year, role, category, summary, tech, featured, image, image_alt,
  problem, challenge, approach, architecture_summary, architecture_diagram, impact,
  timeline, lessons, created_at, updated_at
)
SELECT
  'foody-shopy', 'Foody Shopy', '2026', 'Sole Engineer · End-to-End Delivery', 'Operations Platform',
  'I built a production-ready food delivery platform, connecting customer ordering, restaurant fulfillment, rider updates, and admin operations in one system.',
  '[".NET 10","Flutter","Next.js","PostgreSQL","RabbitMQ","Redis","SignalR","Razorpay"]',
  1, '/images/projects/foody-shopy-cover.webp',
  'Illustration of customer, restaurant, rider, and admin apps connected to a shared order system',
  'A food order crosses four views of the same job. Customers need confirmation, restaurants need to manage preparation, riders need status updates, and operators need to see where an order needs attention.',
  'Coordinate order state, permissions, payment, and real-time updates across the apps so each role sees and can act on the right information.',
  '[
    "Owned the architecture and implementation end to end, from the .NET backend and data model to the customer, restaurant, and rider apps and the admin portal.",
    "Modeled ordering and fulfillment as shared workflows, with role-specific APIs and interfaces for each handoff.",
    "Connected Razorpay payments, RabbitMQ background processing, and SignalR updates so payment and order status can reach the right surfaces.",
    "Validated a management workflow with 12 development-environment smoke checks and separate PostgreSQL integration tests. That evidence covers the tested workflow, not a platform-wide launch."
  ]',
  'Flutter apps and a Next.js admin portal use a shared ASP.NET Core API. PostgreSQL holds order data, Redis supports caching, RabbitMQ carries background work, and SignalR delivers live updates.',
  '{
    "pipeline": [
      {"kind":"client","label":"Four app surfaces","sub":"Customer, restaurant, rider, admin"},
      {"kind":"service","label":"ASP.NET Core API","sub":"Orders, payments, access"},
      {"kind":"data","label":"RabbitMQ","sub":"Asynchronous work"},
      {"kind":"service","label":"Workers & SignalR","sub":"Notifications and status updates"}
    ],
    "stores": [
      {"label":"PostgreSQL","sub":"Order data"},
      {"label":"Redis","sub":"Cache and session data"}
    ]
  }',
  '[
    {"value":"Production-ready","label":"Core food delivery platform, not a public launch claim"},
    {"value":"4","label":"Connected app surfaces built by one engineer"},
    {"value":"12","label":"Smoke checks for a management workflow in development"}
  ]',
  '[
    {"phase":"Design","detail":"Mapped responsibilities and handoffs across all four roles"},
    {"phase":"Build","detail":"Implemented the shared backend, apps, and service integrations"},
    {"phase":"Validate","detail":"Prepared the core for production; tested zone-management increments separately"}
  ]',
  '[
    "When several teams act on the same order, a shared state model matters more than adding more screens.",
    "Separate what a smoke test proves from what only a live rollout can prove."
  ]',
  unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM projects)
  AND NOT EXISTS (SELECT 1 FROM projects WHERE slug = 'foody-shopy');
--> statement-breakpoint
WITH base AS (
  SELECT COALESCE(MIN(sort_order), 0) AS first_sort_order
  FROM projects
  WHERE slug NOT IN ('foody-shopy', 'ai-wiki-assistant')
)
UPDATE projects
SET featured = 1,
    sort_order = (SELECT first_sort_order FROM base) - CASE slug WHEN 'foody-shopy' THEN 2 ELSE 1 END
WHERE slug IN ('foody-shopy', 'ai-wiki-assistant');
--> statement-breakpoint
UPDATE projects
SET summary = 'An Azure OpenAI assistant that lets employees query internal documents and verify answers against cited sources. Piloted with one team before a wider rollout.'
WHERE slug = 'ai-wiki-assistant'
  AND summary = 'A retrieval assistant that turned scattered internal docs into answers employees could actually trust.';
--> statement-breakpoint
WITH copy (title, old_blurb, new_blurb) AS (
  VALUES
    ('Applied AI', 'Putting language models to work with grounding and guardrails.',
     'Ground answers in trusted documents, show the sources, and respect existing access rules.'),
    ('Systems & Backend', 'Designing services and data models that stay clear as they grow.',
     'Connect existing systems through clear APIs, data models, and permissions.'),
    ('Web & Product', 'Building interfaces that make complex systems feel simple.',
     'Give each role a clear interface for the work it needs to do.'),
    ('Cloud & Delivery', 'Shipping reliably with automation instead of ceremony.',
     'Automate releases and make the system easier to operate after handoff.')
)
UPDATE capability_groups
SET blurb = copy.new_blurb
FROM copy
WHERE capability_groups.title = copy.title AND capability_groups.blurb = copy.old_blurb;
--> statement-breakpoint
UPDATE capability_groups
SET sort_order = (SELECT COALESCE(MIN(sort_order), 0) - 1 FROM capability_groups WHERE title != 'Applied AI')
WHERE title = 'Applied AI';
--> statement-breakpoint
-- Clear only saved copies of the previous defaults; leave Studio-authored text intact.
UPDATE settings
SET value = json_remove(value, '$.hero.availability')
WHERE key = 'site' AND json_extract(value, '$.hero.availability') = 'Open to select opportunities';
--> statement-breakpoint
UPDATE settings
SET value = json_remove(value, '$.about.lead')
WHERE key = 'site'
  AND json_extract(value, '$.about.lead') = 'I''m a software engineer based in Bangalore, currently building enterprise platforms at Publicis Sapient.';
--> statement-breakpoint
UPDATE settings
SET value = json_remove(value, '$.about.body')
WHERE key = 'site'
  AND json_extract(value, '$.about.body') = json('[
    "My work sits where architecture meets delivery — designing the backend, shaping the data model, and keeping what ships reliable under real load. I like the unglamorous parts: clear boundaries, sensible data, fast feedback loops, and code the next person can actually read.",
    "Over four years I''ve built role-based access systems, internal AI assistants, and DevOps tooling used by working teams. I try to leave every system simpler and better understood than I found it."
  ]');
--> statement-breakpoint
UPDATE settings
SET value = json_remove(value, '$.footer.tagline')
WHERE key = 'site' AND json_extract(value, '$.footer.tagline') = 'Building software that earns trust.';
--> statement-breakpoint
UPDATE settings
SET value = json_set(settings.value, '$.heroMeta[' || field.key || '].value', 'Applied AI · Integrations')
FROM json_each((SELECT value FROM settings WHERE key = 'site'), '$.heroMeta') AS field
WHERE settings.key = 'site'
  AND json_extract(field.value, '$.label') = 'Focus'
  AND json_extract(field.value, '$.value') = 'Systems · Web · AI';
--> statement-breakpoint
UPDATE settings
SET value = json_set(settings.value, '$.aboutFacts[' || field.key || '].value', 'Applied AI · Integrations')
FROM json_each((SELECT value FROM settings WHERE key = 'site'), '$.aboutFacts') AS field
WHERE settings.key = 'site'
  AND json_extract(field.value, '$.label') = 'Focus'
  AND json_extract(field.value, '$.value') = 'Backend · Web · Applied AI';
--> statement-breakpoint
UPDATE settings
SET value = json_set(settings.value, '$.aboutFacts[' || field.key || '].value', 'Open to AI FDE roles')
FROM json_each((SELECT value FROM settings WHERE key = 'site'), '$.aboutFacts') AS field
WHERE settings.key = 'site'
  AND json_extract(field.value, '$.label') = 'Availability'
  AND json_extract(field.value, '$.value') = 'Open to select work';
