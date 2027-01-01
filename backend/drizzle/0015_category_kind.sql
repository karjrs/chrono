ALTER TABLE "categories" ADD COLUMN "kind" text DEFAULT 'other' NOT NULL;--> statement-breakpoint
UPDATE "categories" SET "kind" = CASE "id"
	WHEN 'sleep' THEN 'sleep'
	WHEN 'work' THEN 'work'
	WHEN 'growth' THEN 'learning'
	WHEN 'sport' THEN 'movement'
	WHEN 'recovery' THEN 'rest'
	WHEN 'chores' THEN 'home'
	ELSE 'other'
END;
