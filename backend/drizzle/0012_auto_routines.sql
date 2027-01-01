ALTER TABLE "entries" ADD COLUMN "saved_id" uuid;--> statement-breakpoint
ALTER TABLE "saved_entries" ADD COLUMN "auto" jsonb;--> statement-breakpoint
ALTER TABLE "settings" ADD COLUMN "saved_asked" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "entries_saved_date_idx" ON "entries" USING btree ("saved_id","date");