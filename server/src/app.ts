import cors from "cors";
import express from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import type { Env } from "./config/env.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import { apiLimiter } from "./middleware/rateLimit.js";
import { routes } from "./routes/index.js";
import { createChat, type ChatService } from "./services/chat.js";
import { createGithub, type GithubService } from "./services/github.js";
import { createMailer, type Mailer } from "./services/mail.js";

interface Deps { mailer?: Mailer | null; github?: GithubService | null; chat?: ChatService | null }

export function createApp(env: Env, deps: Deps = {}) {
  const github = deps.github !== undefined ? deps.github : createGithub(env);
  const app = express();
  app.set("trust proxy", env.TRUST_PROXY);
  app.use(pinoHttp({
    level: env.LOG_LEVEL,
    autoLogging: { ignore: (req) => req.url === "/api/health" },
    // Method, path and status are enough. No bodies, cookies or addresses.
    serializers: { req: (r: { method: string; url: string }) => ({ method: r.method, url: r.url }), res: (r: { statusCode: number }) => ({ status: r.statusCode }) },
  }));
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGINS.length ? env.CORS_ORIGINS : false, methods: ["GET", "POST"] }));
  // A conversation is larger than a contact message. Hindi text takes three bytes a letter.
  app.use("/api/chat", express.json({ limit: "64kb" }));
  app.use(express.json({ limit: "20kb" }));
  app.use("/api", apiLimiter(), routes(
    deps.mailer !== undefined ? deps.mailer : createMailer(env),
    github,
    deps.chat !== undefined ? deps.chat : createChat(env, github),
    env.CHAT_DAILY_LIMIT,
  ));
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
