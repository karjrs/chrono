ALTER TABLE "settings" ADD COLUMN "time_format" text DEFAULT 'short' NOT NULL;--> statement-breakpoint
ALTER TABLE "settings" ADD COLUMN "background" jsonb DEFAULT '{"hills":true,"clouds":true,"stars":true,"glow":true}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "settings" ADD COLUMN "numbers" jsonb DEFAULT '{"show":true,"slots":["plan","goals","end"]}'::jsonb NOT NULL;