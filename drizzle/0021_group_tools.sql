UPDATE skills
SET category = 'Collaboration', updated_at = unixepoch() * 1000
WHERE name = 'Jira' AND category = 'Cloud & DevOps';
--> statement-breakpoint
UPDATE skills
SET category = 'Messaging', updated_at = unixepoch() * 1000
WHERE name = 'Solace' AND category = 'Backend';
--> statement-breakpoint
UPDATE skills
SET category = 'Messaging', updated_at = unixepoch() * 1000
WHERE name = 'Braze' AND category = 'Customer Engagement';
--> statement-breakpoint
-- Keep each set together, AI and cloud first; inside a set the tools keep their order.
UPDATE skills
SET sort_order = ranked.place
FROM (
  SELECT id, ROW_NUMBER() OVER (
    ORDER BY CASE category
      WHEN 'Applied AI' THEN 0
      WHEN 'Cloud & DevOps' THEN 1
      WHEN 'Backend' THEN 2
      WHEN 'Languages' THEN 3
      WHEN 'Frontend' THEN 4
      WHEN 'Data' THEN 5
      WHEN 'Messaging' THEN 6
      WHEN 'Developer Tools' THEN 7
      WHEN 'Collaboration' THEN 8
      ELSE 9
    END, sort_order, id
  ) - 1 AS place
  FROM skills
) AS ranked
WHERE ranked.id = skills.id;
