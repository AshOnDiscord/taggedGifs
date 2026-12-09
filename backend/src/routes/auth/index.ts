import { Elysia } from "elysia";
import authenticate from "@shared/oauth";
import { db } from "@/db";
import { sessionTable, usersTable } from "@/db/schema";

export default new Elysia({
  prefix: "/auth",
}).get("/login", async ({ query, set }) => {
  const { code, iss } = query;

  console.log("GIF_TAGGER | OAUTH AUTH", query);

  const userResult = await authenticate(
    { code, iss },
    {
      clientId: Bun.env.CLIENT_ID,
      clientSecret: Bun.env.CLIENT_SECRET,
      redirectUri: Bun.env.REDIRECT_URI,
    },
  );

  if (userResult.isErr()) {
    console.error("GIF_TAGGER | AUTH ERROR", userResult.error);
    set.status = userResult.error.status;
    return { error: userResult.error };
  }

  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const token = Buffer.from(bytes).toString("base64url");

  const hasher = new Bun.CryptoHasher("sha256");
  hasher.update(token);
  const hashedToken = hasher.digest("base64url");

  console.log(
    "GIF_TAGGER | AUTHENTICATED USER",
    userResult.value.id,
    hashedToken,
  );

  const username = userResult.value.global_name ?? userResult.value.username;

  await db
    .insert(usersTable)
    .values({
      id: userResult.value.id,
      username,
    })
    .onConflictDoUpdate({
      target: usersTable.id,
      set: { username },
    });

  await db.insert(sessionTable).values({
    userId: userResult.value.id,
    tokenHash: hashedToken,
  });

  return {
    status: "ok",
    user: userResult.value,
    token: token,
    hash: hashedToken,
  };
});
