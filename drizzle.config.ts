import { defineConfig } from "drizzle-kit"

/** `pnpm db:generate` compares the tables in server/db/schema with the last migration and writes the next one. */
export default defineConfig({
  dialect: "postgresql",
  schema: "./server/db/schema/*.ts",
  out: "./server/db/migrations",
  casing: "snake_case",
})
