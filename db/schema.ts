import { pgTable, serial, integer, timestamp } from "drizzle-orm/pg-core";

export const highScores = pgTable("high_scores", {
  id: serial().primaryKey(),
  score: integer().notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});
