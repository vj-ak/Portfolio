ALTER TABLE `credentials` ADD `credential_url` text;
--> statement-breakpoint
UPDATE credentials
SET credential_url = 'https://learn.microsoft.com/api/credentials/share/en-us/VijayAkashM-0322/6D724BE9E361CC28?sharingId=9718ECAC885B2682',
    updated_at = unixepoch() * 1000
WHERE kind = 'certification' AND upper(trim(badge)) = 'AI-200';