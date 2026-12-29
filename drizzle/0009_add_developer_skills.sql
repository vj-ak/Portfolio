WITH additions (name, category, position) AS (
  VALUES
    ('Python', 'Languages', 1),
    ('Google Gemini', 'Applied AI', 2),
    ('Claude', 'Applied AI', 3),
    ('GitHub Copilot', 'Applied AI', 4),
    ('Visual Studio Code', 'Developer Tools', 5),
    ('Visual Studio', 'Developer Tools', 6)
)
INSERT INTO skills (name, category, sort_order, created_at, updated_at)
SELECT additions.name, additions.category, (SELECT MAX(sort_order) FROM skills) + additions.position,
       unixepoch() * 1000, unixepoch() * 1000
FROM additions
WHERE EXISTS (SELECT 1 FROM skills)
  AND NOT EXISTS (SELECT 1 FROM skills WHERE lower(trim(skills.name)) = lower(additions.name));
