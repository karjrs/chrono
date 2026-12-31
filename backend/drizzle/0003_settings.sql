CREATE TABLE "settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"order" jsonb NOT NULL,
	"plan_minutes" jsonb NOT NULL,
	"days_per_week" jsonb NOT NULL,
	"week_start" integer NOT NULL,
	CONSTRAINT "settings_single_row" CHECK ("settings"."id" = 1)
);
