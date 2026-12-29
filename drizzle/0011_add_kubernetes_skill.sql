INSERT INTO skills (name, category, sort_order, created_at, updated_at)
SELECT 'Kubernetes', 'Cloud & DevOps', (SELECT MAX(sort_order) + 1 FROM skills),
       unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM skills)
  AND NOT EXISTS (SELECT 1 FROM skills WHERE lower(trim(name)) = 'kubernetes');
