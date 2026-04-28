"use server"

import { and, eq, sql } from "drizzle-orm"
import { revalidatePath } from "next/cache"

import { getDb } from "@/lib/db"
import { news, newsVote } from "@/lib/db/schema"
import { requireCurrentUser } from "@/lib/session"

export type SubmitNewsState = {
  code?: "UNAUTHORIZED"
  message: string
  ok: boolean
}

export type NewsActionResult = {
  code?: "FORBIDDEN" | "INVALID" | "UNAUTHORIZED"
  message: string
  ok: boolean
}

type NewsFormValues =
  | { error: string; ok: false }
  | { ok: true; title: string; url: string }

function validateNewsId(newsId: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    newsId,
  )
}

function validateNewsForm(formData: FormData): NewsFormValues {
  const title = String(formData.get("title") ?? "").trim()
  const rawUrl = String(formData.get("url") ?? "").trim()

  if (title.length < 3) {
    return { error: "Title must be at least 3 characters.", ok: false }
  }

  let url: URL

  try {
    url = new URL(rawUrl)
  } catch {
    return { error: "Enter a valid URL, including https://.", ok: false }
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    return { error: "Only http and https links are supported.", ok: false }
  }

  return { ok: true, title, url: url.toString() }
}

export async function submitNews(
  _previousState: SubmitNewsState,
  formData: FormData,
): Promise<SubmitNewsState> {
  const user = await requireCurrentUser()

  if (!user) {
    return {
      code: "UNAUTHORIZED",
      ok: false,
      message: "Sign in to submit news.",
    }
  }

  const values = validateNewsForm(formData)

  if (!values.ok) {
    return { ok: false, message: values.error }
  }

  try {
    const db = getDb()
    await db.insert(news).values({
      title: values.title,
      url: values.url,
      userId: user.id,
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

  if (!validateNewsId(newsId)) {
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

export async function updateNews(
  newsId: string,
  formData: FormData,
): Promise<NewsActionResult> {
  const user = await requireCurrentUser()

  if (!user) {
    return {
      code: "UNAUTHORIZED",
      ok: false,
      message: "Sign in to edit news.",
    }
  }

  if (!validateNewsId(newsId)) {
    return { code: "INVALID", ok: false, message: "Invalid news id." }
  }

  const values = validateNewsForm(formData)

  if (!values.ok) {
    return { code: "INVALID", ok: false, message: values.error }
  }

  try {
    const db = getDb()
    const updatedRows = await db
      .update(news)
      .set({
        title: values.title,
        url: values.url,
        updatedAt: sql`now()`,
      })
      .where(and(eq(news.id, newsId), eq(news.userId, user.id)))
      .returning({ id: news.id })

    if (updatedRows.length === 0) {
      return {
        code: "FORBIDDEN",
        ok: false,
        message: "You can only edit news you submitted.",
      }
    }
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Failed to edit news.",
    }
  }

  revalidatePath("/")

  return { ok: true, message: "News updated." }
}

export async function setNewsHidden(
  newsId: string,
  hidden: boolean,
): Promise<NewsActionResult> {
  const user = await requireCurrentUser()

  if (!user) {
    return {
      code: "UNAUTHORIZED",
      ok: false,
      message: "Sign in to manage news.",
    }
  }

  if (!validateNewsId(newsId)) {
    return { code: "INVALID", ok: false, message: "Invalid news id." }
  }

  try {
    const db = getDb()
    const updatedRows = await db
      .update(news)
      .set({
        isHidden: hidden,
        updatedAt: sql`now()`,
      })
      .where(and(eq(news.id, newsId), eq(news.userId, user.id)))
      .returning({ id: news.id })

    if (updatedRows.length === 0) {
      return {
        code: "FORBIDDEN",
        ok: false,
        message: "You can only manage news you submitted.",
      }
    }
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Failed to update news.",
    }
  }

  revalidatePath("/")

  return { ok: true, message: hidden ? "News hidden." : "News shown." }
}

export async function deleteNews(newsId: string): Promise<NewsActionResult> {
  const user = await requireCurrentUser()

  if (!user) {
    return {
      code: "UNAUTHORIZED",
      ok: false,
      message: "Sign in to delete news.",
    }
  }

  if (!validateNewsId(newsId)) {
    return { code: "INVALID", ok: false, message: "Invalid news id." }
  }

  try {
    const db = getDb()
    const deletedRows = await db
      .delete(news)
      .where(and(eq(news.id, newsId), eq(news.userId, user.id)))
      .returning({ id: news.id })

    if (deletedRows.length === 0) {
      return {
        code: "FORBIDDEN",
        ok: false,
        message: "You can only delete news you submitted.",
      }
    }
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Failed to delete news.",
    }
  }

  revalidatePath("/")

  return { ok: true, message: "News deleted." }
}
