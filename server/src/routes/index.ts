import { Router } from "express";
import { contactController } from "../controllers/contact.js";
import { contactLimiter } from "../middleware/rateLimit.js";
import type { GithubService } from "../services/github.js";
import type { Mailer } from "../services/mail.js";

export function routes(mailer: Mailer | null, github: GithubService | null) {
  const r = Router();
  r.get("/health", (_req, res) => { res.json({ status: "ok" }); });
  r.post("/contact", contactLimiter(), contactController(mailer));
  r.get("/github", async (_req, res) => {
    const data = github ? await github.get() : null;
    // 204: nothing to show, so the client keeps its static list.
    if (!data) { res.status(204).end(); return; }
    res.set("Cache-Control", "public, max-age=900").json(data);
  });
  return r;
}
