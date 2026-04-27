CREATE TABLE "news" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"url" text NOT NULL,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL,
	"votes" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "news_votes_non_negative" CHECK ("news"."votes" >= 0)
);

ALTER TABLE "news" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "news are publicly readable"
ON "news"
FOR SELECT
TO anon, authenticated
USING (true);
