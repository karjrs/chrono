ALTER TABLE "saved_entries" ADD COLUMN "position" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
UPDATE "saved_entries" SET "position" = "numbered"."row" - 1 FROM (SELECT "id", row_number() OVER (ORDER BY "created_at") AS "row" FROM "saved_entries") AS "numbered" WHERE "saved_entries"."id" = "numbered"."id";
