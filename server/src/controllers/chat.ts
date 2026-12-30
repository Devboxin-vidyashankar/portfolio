import type { Request, Response } from "express";
import type { ChatService } from "../services/chat.js";
import { chatSchema } from "../validators/chat.js";

const DAY = 86_400_000;

/** Streams the answer as server-sent events: {"t": text}, then {"done": true} or {"error": message}. */
export function chatController(chat: ChatService | null, dailyLimit: number) {
  // A ceiling across all visitors, so a public endpoint cannot run up an open-ended bill.
  let day = 0, used = 0;

  return async (req: Request, res: Response) => {
    const fail = (status: number, message: string) => { res.status(status).json({ error: { message } }); };
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) return fail(422, "That message could not be read. Keep it under 1000 characters.");
    if (!chat) return fail(503, "The assistant is not connected yet. Please use the contact form.");
    const today = Math.floor(Date.now() / DAY);
    if (today !== day) { day = today; used = 0; }
    if (used >= dailyLimit) return fail(429, "The assistant has reached today's limit. Please use the contact form.");
    used++;

    const abort = new AbortController();
    res.on("close", () => abort.abort());
    // Headers go out with the first text, so a failure before it still gets a proper status.
    const send = (data: object) => {
      if (!res.headersSent) res.writeHead(200, { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform", "X-Accel-Buffering": "no" });
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    try {
      for await (const t of chat.reply(parsed.data.messages, abort.signal)) send({ t });
      send({ done: true });
      res.end();
    } catch (err) {
      if (abort.signal.aborted) return;
      const e = err as { status?: number; name?: string };
      req.log?.error({ status: e.status, name: e.name }, "chat: request failed");
      // 429 and 413 are the provider's per-minute limits.
      const message = e.status === 429 || e.status === 413
        ? "The assistant is busy right now. Please try again in a minute."
        : "The assistant could not answer just now. Please try again in a moment.";
      if (!res.headersSent) return fail(502, message);
      send({ error: message });
      res.end();
    }
  };
}
