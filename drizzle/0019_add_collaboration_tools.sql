INSERT INTO skills (name, category, sort_order, created_at, updated_at)
SELECT 'Braze', 'Customer Engagement', (SELECT MAX(sort_order) + 1 FROM skills), unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM skills)
  AND NOT EXISTS (SELECT 1 FROM skills WHERE lower(trim(name)) = 'braze');
--> statement-breakpoint
INSERT INTO skills (name, category, sort_order, created_at, updated_at)
SELECT 'Miro', 'Collaboration', (SELECT MAX(sort_order) + 1 FROM skills), unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM skills)
  AND NOT EXISTS (SELECT 1 FROM skills WHERE lower(trim(name)) = 'miro');
--> statement-breakpoint
INSERT INTO skills (name, category, sort_order, created_at, updated_at)
SELECT 'Microsoft Teams', 'Collaboration', (SELECT MAX(sort_order) + 1 FROM skills), unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM skills)
  AND NOT EXISTS (SELECT 1 FROM skills WHERE lower(trim(name)) = 'microsoft teams');
--> statement-breakpoint
INSERT INTO skills (name, category, sort_order, created_at, updated_at)
SELECT 'Microsoft 365', 'Collaboration', (SELECT MAX(sort_order) + 1 FROM skills), unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM skills)
  AND NOT EXISTS (SELECT 1 FROM skills WHERE lower(trim(name)) = 'microsoft 365');
