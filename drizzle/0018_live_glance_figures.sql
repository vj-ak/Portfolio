UPDATE settings
SET value = json_set(value, '$.metrics[1].note', 'Azure DevOps CI/CD pipelines at Decos Software Development.')
WHERE key = 'site'
  AND json_extract(value, '$.metrics[1].value') = '30%'
  AND json_extract(value, '$.metrics[1].label') = 'Faster releases via CI/CD automation'
  AND json_extract(value, '$.metrics[1].note') IS NULL;
--> statement-breakpoint
UPDATE settings
SET value = json_set(value, '$.metrics[2].value', '{projects}', '$.metrics[2].label', 'Projects you can explore here')
WHERE key = 'site'
  AND json_extract(value, '$.metrics[2].value') = '3'
  AND json_extract(value, '$.metrics[2].label') = 'Enterprise platforms delivered';
--> statement-breakpoint
UPDATE settings
SET value = json_set(value, '$.metrics[3].value', '{certifications}', '$.metrics[3].label', 'Certifications earned')
WHERE key = 'site'
  AND json_extract(value, '$.metrics[3].value') = '2'
  AND json_extract(value, '$.metrics[3].label') = 'Internal tools adopted across teams';
