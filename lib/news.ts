import { asc, desc } from "drizzle-orm"

import { getDb } from "@/lib/db"
import { news, type NewsItem } from "@/lib/db/schema"

export type NewsListResult =
  | { news: NewsItem[]; error: null }
  | { news: NewsItem[]; error: string }

export async function getLatestNews(): Promise<NewsListResult> {
  try {
    const db = getDb()
    const rows = await db
      .select()
      .from(news)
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
