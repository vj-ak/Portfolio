CREATE TABLE `activity_log` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`actor` text DEFAULT '' NOT NULL,
	`action` text NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` integer,
	`entity_label` text DEFAULT '' NOT NULL,
	`detail` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `activity_created_idx` ON `activity_log` (`created_at`);--> statement-breakpoint
CREATE TABLE `post_redirects` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`old_slug` text NOT NULL,
	`post_id` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`post_id`) REFERENCES `posts`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `post_redirects_old_slug_unique` ON `post_redirects` (`old_slug`);--> statement-breakpoint
CREATE TABLE `series` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`cover_image` text DEFAULT '' NOT NULL,
	`is_published` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `series_slug_unique` ON `series` (`slug`);--> statement-breakpoint
ALTER TABLE `categories` ADD `parent_id` integer REFERENCES categories(id) ON DELETE set null;--> statement-breakpoint
ALTER TABLE `categories` ADD `sort_order` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `categories` ADD `is_active` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `categories` ADD `updated_at` integer;--> statement-breakpoint
ALTER TABLE `media` ADD `caption` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `media` ADD `credit` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `post_revisions` ADD `version` integer;--> statement-breakpoint
ALTER TABLE `post_revisions` ADD `summary` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `post_revisions` ADD `actor` text DEFAULT '' NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `post_revisions_version_unique` ON `post_revisions` (`post_id`,`version`) WHERE version IS NOT NULL;--> statement-breakpoint
ALTER TABLE `posts` ADD `subtitle` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `posts` ADD `content_type` text DEFAULT 'technical-article' NOT NULL;--> statement-breakpoint
ALTER TABLE `posts` ADD `difficulty` text;--> statement-breakpoint
ALTER TABLE `posts` ADD `language` text DEFAULT 'en' NOT NULL;--> statement-breakpoint
ALTER TABLE `posts` ADD `series_id` integer REFERENCES series(id) ON DELETE set null;--> statement-breakpoint
ALTER TABLE `posts` ADD `series_position` integer;--> statement-breakpoint
ALTER TABLE `posts` ADD `article_references` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `posts` ADD `word_count` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `posts` ADD `reading_time` integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `posts` ADD `version` integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `posts` ADD `review_note` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `posts` ADD `og_title` text;--> statement-breakpoint
ALTER TABLE `posts` ADD `og_description` text;--> statement-breakpoint
ALTER TABLE `posts` ADD `focus_keyword` text;--> statement-breakpoint
ALTER TABLE `posts` ADD `secondary_keywords` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `posts` ADD `canonical_url` text;--> statement-breakpoint
ALTER TABLE `posts` ADD `no_index` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `posts` ADD `no_follow` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `posts` ADD `twitter_card` text DEFAULT 'summary_large_image' NOT NULL;--> statement-breakpoint
CREATE INDEX `posts_status_idx` ON `posts` (`status`);--> statement-breakpoint
CREATE INDEX `posts_published_at_idx` ON `posts` (`published_at`);--> statement-breakpoint
CREATE INDEX `posts_updated_at_idx` ON `posts` (`updated_at`);--> statement-breakpoint
CREATE INDEX `posts_category_idx` ON `posts` (`category_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `posts_series_position_unique` ON `posts` (`series_id`,`series_position`) WHERE series_id IS NOT NULL;