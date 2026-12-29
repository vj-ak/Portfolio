INSERT INTO skills (name, category, sort_order, created_at, updated_at)
SELECT 'Agentic AI Apps', 'Applied AI', (SELECT MAX(sort_order) + 1 FROM skills),
       unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM skills)
  AND NOT EXISTS (SELECT 1 FROM skills WHERE lower(trim(name)) = 'agentic ai apps');
--> statement-breakpoint
UPDATE capability_groups
SET items = json_insert(items, '$[#]', 'Agentic AI Apps'),
    updated_at = unixepoch() * 1000
WHERE lower(trim(title)) = 'applied ai'
  AND NOT EXISTS (
    SELECT 1 FROM json_each(capability_groups.items) WHERE lower(trim(value)) = 'agentic ai apps'
  );
