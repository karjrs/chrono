ALTER TABLE "entries" ADD COLUMN "from" integer;--> statement-breakpoint
ALTER TABLE "entries" ADD COLUMN "to" integer;--> statement-breakpoint
ALTER TABLE "saved_entries" ADD COLUMN "from" integer;--> statement-breakpoint
ALTER TABLE "saved_entries" ADD COLUMN "to" integer;--> statement-breakpoint
ALTER TABLE "settings" ADD COLUMN "entry_type" jsonb DEFAULT '{"sleep":"span"}'::jsonb NOT NULL;