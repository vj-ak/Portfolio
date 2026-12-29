UPDATE settings
SET value = json_set(value, '$.metrics[0].value', '{years}+')
WHERE key = 'site'
  AND json_extract(value, '$.metrics[0].value') = '4+'
  AND json_extract(value, '$.metrics[0].label') = 'Years shipping production software';
--> statement-breakpoint
UPDATE settings
SET value = json_set(value, '$.heroMeta[3].label', 'Experience', '$.heroMeta[3].value', '{experience}')
WHERE key = 'site'
  AND json_extract(value, '$.heroMeta[3].label') = 'Since'
  AND json_extract(value, '$.heroMeta[3].value') = '2022';
--> statement-breakpoint
UPDATE settings
SET value = json_insert(
  value,
  '$.aboutFacts[#]', json_object('label', 'Career started', 'value', '23 Aug 2022'),
  '$.aboutFacts[#]', json_object('label', 'Tech knowledge', 'value', 'Since 2018')
)
WHERE key = 'site'
  AND json_type(value, '$.aboutFacts') = 'array'
  AND NOT EXISTS (
    SELECT 1 FROM json_each(settings.value, '$.aboutFacts')
    WHERE json_extract(json_each.value, '$.label') IN ('Career started', 'Tech knowledge')
  );
--> statement-breakpoint
UPDATE settings
SET value = json_remove(
  json_insert(value, '$.aboutFacts[#]', json_extract(value, '$.aboutFacts[4]')),
  '$.aboutFacts[4]'
)
WHERE key = 'site'
  AND json_extract(value, '$.aboutFacts[4].label') = 'Availability'
  AND json_extract(value, '$.aboutFacts[5].label') = 'Career started';
