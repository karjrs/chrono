CREATE TABLE "categories" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text,
	"icon" text NOT NULL,
	"color" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
INSERT INTO "categories" ("id", "icon", "color", "created_at") VALUES
	('sleep', 'moon', 'plum', '2026-01-01T00:00:00Z'),
	('work', 'briefcase', 'amber', '2026-01-01T00:00:01Z'),
	('growth', 'book', 'lavender', '2026-01-01T00:00:02Z'),
	('sport', 'activity', 'coral', '2026-01-01T00:00:03Z'),
	('recovery', 'leaf', 'sage', '2026-01-01T00:00:04Z'),
	('chores', 'house', 'sand', '2026-01-01T00:00:05Z');
