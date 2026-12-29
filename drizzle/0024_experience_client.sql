ALTER TABLE `experience` ADD `client` text DEFAULT '' NOT NULL;--> statement-breakpoint
UPDATE experience SET client = 'H&M', updated_at = unixepoch() * 1000
WHERE company = 'Publicis Sapient' AND client = '';
