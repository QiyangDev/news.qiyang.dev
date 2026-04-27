import "server-only"

import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"

import * as schema from "@/lib/db/schema"
import { normalizeDatabaseUrl } from "@/lib/db/url"

let dbClient: ReturnType<typeof drizzle<typeof schema>> | null = null

export function getDb() {
  if (dbClient) {
    return dbClient
  }

  const databaseUrl = process.env.DATABASE_URL

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured.")
  }

  const client = postgres(normalizeDatabaseUrl(databaseUrl), {
    prepare: false,
  })

  dbClient = drizzle(client, { schema })

  return dbClient
}
