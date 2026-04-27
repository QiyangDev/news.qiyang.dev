import {
  check,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const news = pgTable(
  "news",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    url: text("url").notNull(),
    publishedAt: timestamp("published_at", {
      mode: "string",
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),
    votes: integer("votes").notNull().default(0),
  },
  (table) => [
    check("news_votes_non_negative", sql`${table.votes} >= 0`),
  ]
)

export type NewsItem = typeof news.$inferSelect
export type NewNewsItem = typeof news.$inferInsert
