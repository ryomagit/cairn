CREATE TABLE `knowledge_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`title` text NOT NULL,
	`body` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT "knowledge_entries_title_not_empty" CHECK(length("knowledge_entries"."title") > 0)
);
--> statement-breakpoint
CREATE INDEX `idx_entries_owner_updated_id` ON `knowledge_entries` (`owner_id`,"updated_at" desc,"id" desc);