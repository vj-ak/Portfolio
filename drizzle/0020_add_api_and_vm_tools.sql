INSERT INTO skills (name, category, sort_order, created_at, updated_at)
SELECT 'Postman', 'Developer Tools', (SELECT MAX(sort_order) + 1 FROM skills), unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM skills)
  AND NOT EXISTS (SELECT 1 FROM skills WHERE lower(trim(name)) = 'postman');
--> statement-breakpoint
INSERT INTO skills (name, category, sort_order, created_at, updated_at)
SELECT 'Bruno', 'Developer Tools', (SELECT MAX(sort_order) + 1 FROM skills), unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM skills)
  AND NOT EXISTS (SELECT 1 FROM skills WHERE lower(trim(name)) = 'bruno');
--> statement-breakpoint
INSERT INTO skills (name, category, sort_order, created_at, updated_at)
SELECT 'Windows App (VMs)', 'Developer Tools', (SELECT MAX(sort_order) + 1 FROM skills), unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM skills)
  AND NOT EXISTS (SELECT 1 FROM skills WHERE lower(trim(name)) = 'windows app (vms)');
