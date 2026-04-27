"use server"

import { eq, sql } from "drizzle-orm"
import { revalidatePath } from "next/cache"

import { getDb } from "@/lib/db"
import { news, newsVote } from "@/lib/db/schema"
import { requireCurrentUser } from "@/lib/session"

export type SubmitNewsState = {
  code?: "UNAUTHORIZED"
  message: string
  ok: boolean
}

export async function submitNews(
  _previousState: SubmitNewsState,
  formData: FormData
): Promise<SubmitNewsState> {
  const user = await requireCurrentUser()

  if (!user) {
    return {
      code: "UNAUTHORIZED",
      ok: false,
      message: "Sign in to submit news.",
    }
  }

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
  const user = await requireCurrentUser()

  if (!user) {
    return {
      code: "UNAUTHORIZED" as const,
      ok: false,
      message: "Sign in to up vote news.",
    }
  }

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(newsId)) {
    return { ok: false, message: "Invalid news id." }
  }

  try {
    const db = getDb()
    const insertedVotes = await db
      .insert(newsVote)
      .values({
        newsId,
        userId: user.id,
      })
      .onConflictDoNothing({
        target: [newsVote.userId, newsVote.newsId],
      })
      .returning({ id: newsVote.id })

    if (insertedVotes.length === 0) {
      return {
        code: "ALREADY_VOTED" as const,
        ok: false,
        message: "You have already up voted this news.",
      }
    }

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
