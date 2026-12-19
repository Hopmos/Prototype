CREATE TABLE "welcome_emails" (
	"identity_id" text PRIMARY KEY,
	"claimed_at" timestamp with time zone DEFAULT now() NOT NULL
);
