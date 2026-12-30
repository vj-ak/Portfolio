UPDATE credentials
SET kind = 'certification',
    updated_at = unixepoch() * 1000
WHERE kind = 'course' AND title = 'Deep Learning' AND issuer = 'Internshala';