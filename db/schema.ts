import { pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const welcomeEmails = pgTable('welcome_emails', {
    identityId: text('identity_id').primaryKey(),
    claimedAt: timestamp('claimed_at', { withTimezone: true }).defaultNow().notNull(),
});
