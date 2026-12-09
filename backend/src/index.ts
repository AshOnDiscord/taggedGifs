import { Elysia } from "elysia";
import cors from "@elysia/cors";
import authRoutes from "./routes/auth";

declare module "bun" {
  interface Env {
    CLIENT_ID: string;
    CLIENT_SECRET: string;
    REDIRECT_URI: string;
  }
}

const app = new Elysia()
  .use(cors())
  .get("/", () => "Hello Elysia")
  .use(authRoutes)
  .listen(8080);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`,
);
