UPDATE settings
SET value = json_set(value, '$.metrics[0].value', '{live}')
WHERE key = 'site'
  AND json_extract(value, '$.metrics[0].value') = '{years}+'
  AND json_extract(value, '$.metrics[0].label') = 'Years shipping production software';
