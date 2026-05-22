CREATE TABLE "high_scores" (
	"id" serial PRIMARY KEY,
	"score" integer NOT NULL,
	"created_at" timestamp DEFAULT now()
);
