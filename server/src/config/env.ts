import { z } from "zod";

const optional = z.preprocess((v) => (v === "" ? undefined : v), z.string().optional());
const flag = z.preprocess((v) => (v === undefined || v === "" ? undefined : v === "true"), z.boolean().optional());

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  /** Comma-separated origins allowed to call the API from another domain. Not needed behind the bundled Nginx. */
  CORS_ORIGINS: z.string().default("").transform((s) => s.split(",").map((o) => o.trim().replace(/\/+$/, "")).filter(Boolean)),
  /** Number of reverse proxies in front of this service. Rate limiting depends on it. */
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  LOG_LEVEL: z.enum(["silent", "error", "warn", "info", "debug"]).default("info"),
  SMTP_HOST: optional,
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: flag,
  SMTP_USER: optional,
  SMTP_PASS: optional,
  MAIL_FROM: optional,
  MAIL_TO: optional,
  GITHUB_USERNAME: optional,
  GITHUB_TOKEN: optional,
  /** Without a key the chat assistant says it is not connected. */
  GROQ_API_KEY: optional,
  CHAT_MODEL: z.preprocess((v) => (v === "" ? undefined : v), z.string().default("openai/gpt-oss-120b")),
  CHAT_BASE_URL: z.preprocess((v) => (v === "" ? undefined : v), z.url().default("https://api.groq.com/openai/v1").transform((u) => u.replace(/\/+$/, ""))),
  /** Answers per day across all visitors. */
  CHAT_DAILY_LIMIT: z.preprocess((v) => (v === "" ? undefined : v), z.coerce.number().int().positive().default(300)),
});

export type Env = z.infer<typeof schema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const r = schema.safeParse(source);
  // Names only. Values could be secrets.
  if (!r.success) throw new Error(`Invalid environment: ${r.error.issues.map((i) => i.path.join(".")).join(", ")}`);
  return r.data;
}

export const mailReady = (e: Env) => !!(e.SMTP_HOST && e.MAIL_FROM && e.MAIL_TO);
