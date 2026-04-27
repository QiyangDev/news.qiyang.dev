import { config } from "dotenv"
import { defineConfig } from "drizzle-kit"

import { normalizeDatabaseUrl } from "./lib/db/url"

config({ path: ".env.local" })
config()

const databaseUrl = process.env.DATABASE_URL

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: databaseUrl ? normalizeDatabaseUrl(databaseUrl) : "",
  },
})
