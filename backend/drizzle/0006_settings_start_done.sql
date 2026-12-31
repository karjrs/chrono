ALTER TABLE "settings" ADD COLUMN "start_done" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- Settings saved before this column: that user is past the first run.
UPDATE "settings" SET "start_done" = true;
