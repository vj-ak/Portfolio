INSERT INTO skills (name, category, sort_order, created_at, updated_at)
SELECT 'Jira', 'Cloud & DevOps', (SELECT MAX(sort_order) + 1 FROM skills),
       unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM skills)
  AND NOT EXISTS (SELECT 1 FROM skills WHERE lower(trim(name)) = 'jira');
--> statement-breakpoint
-- Remove only saved copies of the old defaults so the new defaults apply.
UPDATE settings
SET value = json_remove(value, '$.title')
WHERE key = 'site'
  AND json_extract(value, '$.title') = 'Vijay Akash M — Software Engineer & Systems Builder';
--> statement-breakpoint
UPDATE settings
SET value = json_remove(value, '$.description')
WHERE key = 'site'
  AND json_extract(value, '$.description') = 'Vijay Akash M is a software engineer working across backend architecture, web platforms, and applied AI. Selected work, writing, and case studies.';
--> statement-breakpoint
UPDATE settings
SET value = json_remove(value, '$.hero.headline')
WHERE key = 'site'
  AND json_extract(value, '$.hero.headline') = json('["I build software systems","that hold up in production —","and move the numbers that matter."]');
--> statement-breakpoint
UPDATE settings
SET value = json_remove(value, '$.hero.intro')
WHERE key = 'site'
  AND json_extract(value, '$.hero.intro') = 'Software engineer working across backend architecture, web platforms, and applied AI. Four years turning ambiguous problems into systems teams can rely on.';
