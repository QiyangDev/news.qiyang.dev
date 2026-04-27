"use server"

import { eq, sql } from "drizzle-orm"
import { revalidatePath } from "next/cache"

import { getDb } from "@/lib/db"
import { news } from "@/lib/db/schema"

export type SubmitNewsState = {
  message: string
  ok: boolean
}

export async function submitNews(
  _previousState: SubmitNewsState,
  formData: FormData
): Promise<SubmitNewsState> {
  const title = String(formData.get("title") ?? "").trim()
  const rawUrl = String(formData.get("url") ?? "").trim()

  if (title.length < 3) {
    return { ok: false, message: "Title must be at least 3 characters." }
  }

  let url: URL

  try {
    url = new URL(rawUrl)
  } catch {
    return { ok: false, message: "Enter a valid URL, including https://." }
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    return { ok: false, message: "Only http and https links are supported." }
  }

  try {
    const db = getDb()
    await db.insert(news).values({
      title,
      url: url.toString(),
      votes: 0,
    })
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Failed to submit news.",
    }
  }

  revalidatePath("/")

  return { ok: true, message: "Submitted." }
}

export async function upvoteNews(newsId: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(newsId)) {
    return { ok: false, message: "Invalid news id." }
  }

  try {
    const db = getDb()

    await db
      .update(news)
      .set({ votes: sql`${news.votes} + 1` })
      .where(eq(news.id, newsId))
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Failed to up vote news.",
    }
  }

  revalidatePath("/")

  return { ok: true, message: "Up voted." }
}
