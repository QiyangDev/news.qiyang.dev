import { asc, desc, eq, or } from "drizzle-orm"

import { getDb } from "@/lib/db"
import { news, type NewsItem } from "@/lib/db/schema"
import { requireCurrentUser } from "@/lib/session"

export type NewsListResult =
  | { news: NewsItem[]; error: null }
  | { news: NewsItem[]; error: string }

export async function getLatestNews(): Promise<NewsListResult> {
  try {
    const user = await requireCurrentUser()
    const db = getDb()
    const rows = await db
      .select()
      .from(news)
      .where(
        user
          ? or(eq(news.isHidden, false), eq(news.userId, user.id))
          : eq(news.isHidden, false)
      )
      .orderBy(desc(news.votes), desc(news.publishedAt), asc(news.title))

    return { news: rows, error: null }
  } catch (error) {
    return {
      news: [],
      error:
        error instanceof Error ? error.message : "Failed to load news.",
    }
  }
}
