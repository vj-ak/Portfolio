CREATE TABLE `projects` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`year` text DEFAULT '' NOT NULL,
	`role` text DEFAULT '' NOT NULL,
	`category` text DEFAULT '' NOT NULL,
	`summary` text DEFAULT '' NOT NULL,
	`tech` text DEFAULT '[]' NOT NULL,
	`featured` integer DEFAULT false NOT NULL,
	`image` text DEFAULT '' NOT NULL,
	`image_alt` text DEFAULT '' NOT NULL,
	`links` text DEFAULT '{}' NOT NULL,
	`problem` text,
	`challenge` text,
	`approach` text DEFAULT '[]' NOT NULL,
	`architecture_summary` text,
	`architecture_diagram` text,
	`impact` text DEFAULT '[]' NOT NULL,
	`timeline` text DEFAULT '[]' NOT NULL,
	`lessons` text DEFAULT '[]' NOT NULL,
	`screens` text DEFAULT '[]' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `projects_slug_unique` ON `projects` (`slug`);