CREATE TABLE "plans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category" text NOT NULL,
	"from" date NOT NULL,
	"minutes" integer NOT NULL,
	"days" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "plans_category_from_idx" ON "plans" USING btree ("category","from");--> statement-breakpoint
-- The plan so far becomes the first template, valid for every past day. Days
-- a week become weekdays: 5 is Monday to Friday, 4 is Tue, Thu, Sat, Sun.
INSERT INTO "plans" ("category", "from", "minutes", "days")
SELECT d.id, '2000-01-01',
	COALESCE((s.plan_minutes ->> d.id)::int, d.minutes),
	CASE COALESCE((s.days_per_week ->> d.id)::int, d.n)
		WHEN 4 THEN '[2,4,6,7]'::jsonb
		ELSE (SELECT jsonb_agg(g) FROM generate_series(1, COALESCE((s.days_per_week ->> d.id)::int, d.n)) g)
	END
FROM (VALUES
	('sleep', 480, 7), ('work', 480, 5), ('growth', 90, 5),
	('sport', 60, 4), ('recovery', 90, 7), ('chores', 90, 7)
) AS d(id, minutes, n)
JOIN "categories" c ON c.id = d.id
LEFT JOIN "settings" s ON s.id = 1;--> statement-breakpoint
ALTER TABLE "settings" DROP COLUMN "plan_minutes";--> statement-breakpoint
ALTER TABLE "settings" DROP COLUMN "days_per_week";