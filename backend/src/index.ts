import { Elysia } from "elysia";
import cors from "@elysiajs/cors";

declare module "bun" {
  interface Env {
    CLIENT_ID: string;
    CLIENT_SECRET: string;
    REDIRECT_URI: string;
  }
}

const app = new Elysia()
  .use(
    cors({
      origin: "*",
      methods: ["GET", "POST", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  )

  .get("/", () => "Hello Elysia")

  .get("/auth", async ({ query, set }) => {
    const { code, iss } = query;

    console.log("GIF_TAGGER | OAUTH AUTH", query);

    if (!code) {
      set.status = 400;
      return { error: "Missing authorization code" };
    }

    if (iss !== "https://discord.com") {
      set.status = 400;
      return { error: "Invalid OAuth issuer" };
    }

    // Exchange authorization code
    const tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: Bun.env.CLIENT_ID,
        client_secret: Bun.env.CLIENT_SECRET,
        grant_type: "authorization_code",
        code,
        redirect_uri: Bun.env.REDIRECT_URI,
      }),
    });

    const tokens = await tokenResponse.json();

    if (!tokenResponse.ok) {
      console.error("GIF_TAGGER | TOKEN EXCHANGE FAILED", tokens);
      set.status = 502;
      return { error: "Token exchange failed" };
    }

    // Fetch Discord user
    const userResponse = await fetch("https://discord.com/api/v10/users/@me", {
      headers: {
        Authorization: `Bearer ${tokens.access_token}`,
      },
    });

    const user = await userResponse.json();

    if (!userResponse.ok) {
      console.error("GIF_TAGGER | USER FETCH FAILED", user);
      set.status = 502;
      return { error: "User fetch failed" };
    }

    console.log("GIF_TAGGER | AUTHENTICATED USER", user.id);

    return {
      status: "ok",
      user: {
        id: user.id,
        username: user.username,
        globalName: user.global_name,
        avatar: user.avatar,
        avatarUrl: user.avatar
          ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=256`
          : null,
      },
    };
  })

  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`,
);
