UPDATE credentials SET sort_order = sort_order + 2;
--> statement-breakpoint
INSERT INTO credentials (kind, title, issuer, badge, sort_order, created_at, updated_at)
SELECT 'certification', 'Azure AI Cloud Developer Associate', 'Microsoft', 'AI-200', 0,
       unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM credentials)
  AND NOT EXISTS (SELECT 1 FROM credentials WHERE upper(trim(badge)) = 'AI-200');
--> statement-breakpoint
INSERT INTO credentials (kind, title, issuer, badge, sort_order, created_at, updated_at)
SELECT 'certification', 'GitHub Copilot', 'GitHub', 'GH-300', 1,
       unixepoch() * 1000, unixepoch() * 1000
WHERE EXISTS (SELECT 1 FROM credentials)
  AND NOT EXISTS (SELECT 1 FROM credentials WHERE upper(trim(badge)) = 'GH-300');
