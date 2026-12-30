UPDATE settings
SET value = json_set(value, '$.resume', '/Vijay Akash M - FDE Resume.pdf'),
    updated_at = unixepoch() * 1000
WHERE key = 'site'
  AND json_extract(value, '$.resume') = '/Vijay Akash M - Resume.pdf';