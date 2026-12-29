-- Joins the end of the Messaging set; the tools after it move down one.
UPDATE skills
SET sort_order = sort_order + 1
WHERE sort_order > (SELECT MAX(sort_order) FROM skills WHERE category = 'Messaging')
  AND NOT EXISTS (SELECT 1 FROM skills WHERE lower(trim(name)) = 'adobe campaign');
--> statement-breakpoint
INSERT INTO skills (name, category, sort_order, created_at, updated_at)
SELECT 'Adobe Campaign', 'Messaging',
       COALESCE((SELECT MAX(sort_order) + 1 FROM skills WHERE category = 'Messaging'), (SELECT MAX(sort_order) + 1 FROM skills)),
       unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM skills)
  AND NOT EXISTS (SELECT 1 FROM skills WHERE lower(trim(name)) = 'adobe campaign');
