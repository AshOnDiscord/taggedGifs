import { migrate } from "drizzle-orm/bun-sqlite/migrator";

import { drizzle } from "drizzle-orm/bun-sqlite";
import { Database } from "bun:sqlite";

if (!Bun.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not defined in the environment variables");
}

const sqlite = new Database(Bun.env.DATABASE_URL);
const db = drizzle({ client: sqlite });
migrate(db, { migrationsFolder: "./drizzle" });
