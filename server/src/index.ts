import { createApp } from "./app.js";
import { loadEnv, mailReady } from "./config/env.js";

const env = loadEnv();
const server = createApp(env).listen(env.PORT, () => {
  console.log(`API listening on port ${env.PORT}. Contact email: ${mailReady(env) ? "configured" : "not configured"}. Chat assistant: ${env.GROQ_API_KEY ? env.CHAT_MODEL : "not configured"}.`);
});
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10_000).unref();
  });
}
