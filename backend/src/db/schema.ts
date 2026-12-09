import {
  snakeCase,
  text,
  integer,
  primaryKey,
  index,
  uniqueIndex,
  foreignKey,
} from "drizzle-orm/sqlite-core";

export const usersTable = snakeCase.table("users", {
  id: text().primaryKey(),
  username: text().notNull(),
});

export const sessionTable = snakeCase.table(
  "sessions",
  {
    userId: text()
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    tokenHash: text().notNull().unique(),
  },
  (table) => [index("sessions_user_id_idx").on(table.userId)],
);

export const gifsTable = snakeCase.table(
  "gifs",
  {
    id: integer().primaryKey(),
    userId: text()
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    url: text().notNull(),
    thumbnail: text().notNull(),
  },
  (table) => [
    uniqueIndex("gifs_user_id_id_idx").on(table.userId, table.id),
    index("gifs_user_id_idx").on(table.userId),
  ],
);

export const tagsTable = snakeCase.table(
  "tags",
  {
    id: integer().primaryKey(),
    userId: text()
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    name: text().notNull(),
  },
  (table) => [
    uniqueIndex("tags_user_id_name_idx").on(table.userId, table.name),
    uniqueIndex("tags_user_id_id_idx").on(table.userId, table.id),
  ],
);

export const gifTagsTable = snakeCase.table(
  "gif_tags",
  {
    userId: text()
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    gifId: integer().notNull(),
    tagId: integer().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.gifId, table.tagId] }),

    foreignKey({
      columns: [table.userId, table.gifId],
      foreignColumns: [gifsTable.userId, gifsTable.id],
    }).onDelete("cascade"),

    foreignKey({
      columns: [table.userId, table.tagId],
      foreignColumns: [tagsTable.userId, tagsTable.id],
    }).onDelete("cascade"),

    index("gif_tags_user_id_tag_id_idx").on(table.userId, table.tagId),
  ],
);
