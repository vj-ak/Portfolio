UPDATE credentials
SET credential_url = 'https://learn.microsoft.com/api/credentials/share/en-us/VijayAkashM-0322/48D11A9F074CCF0?sharingId=9718ECAC885B2682',
    updated_at = unixepoch() * 1000
WHERE kind = 'certification' AND upper(trim(badge)) = 'AZ-900' AND credential_url IS NULL;