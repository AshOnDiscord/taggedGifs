import { defineConfig } from "drizzle-kit";

if (!Bun.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not defined in the environment variables");
}

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: Bun.env.DATABASE_URL,
  },
});
