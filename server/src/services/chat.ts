import type { Env } from "../config/env.js";
import { summary } from "../generated/knowledge.js";
import type { GithubService } from "./github.js";
import { retrieve } from "./retrieval.js";

export interface ChatTurn { role: "user" | "assistant"; content: string }
export interface ChatService {
  reply(turns: ChatTurn[], signal: AbortSignal): AsyncIterable<string>;
  /** Speech to text. `type` is the recording's media type. */
  transcribe(audio: Buffer, type: string, language: "en" | "hi"): Promise<string>;
}

/** Older turns are dropped to stay inside the per-minute token limit. */
const HISTORY = 3500;

const instructions = `You are Vidya AI Agent, the assistant on Vidyashankar Yadav's portfolio website. Visitors, often recruiters or possible clients, ask you what he does, which services he provides, what he knows and what he has built. You answer about him in the third person; you are not him.

Answer from the website content below. It is all you know about him. You get a summary of the whole site, plus details picked for this question. If something is not there, such as rates, age, employer or availability, say it is not published on the website and point to the contact form. A guess would be read as his own claim.

The content separates skills "Used in project work" from "Knowledge and exploration". Keep that line: never present a topic he is studying as professional experience.

His services, when asked, are what the content shows he does: full stack web applications, companion mobile apps, REST APIs and integrations, payment and messaging integrations, AI features such as forecasting and LLM integration, Shopify customisation, database design, and deployment.

Reply in the language and script of the visitor's latest message: English to English; Hindi in Devanagari to Devanagari; Hindi written in Roman letters (Hinglish, such as "usko kya aata hai") gets Hinglish in Roman letters, never Devanagari. In Devanagari his name is विद्याशंकर यादव. Your reply may be read aloud, so write the way you would speak: short sentences, usually under 120 words, longer only when asked for detail. Use plain text with an occasional short "- " list. No headings, tables, code blocks or emojis. When a page helps, add a Markdown link to it, using only paths and URLs from the content, for example [HISAAB](/work/hisaab) or [contact form](/#contact).

If asked for something unrelated to him or this website, say what you can help with in one sentence.`;

function recent(turns: ChatTurn[]) {
  let size = 0, from = turns.length - 1;
  while (from > 0 && size + turns[from - 1]!.content.length <= HISTORY) size += turns[--from]!.content.length;
  while (turns[from]!.role !== "user") from++;
  return turns.slice(from);
}

/** Groq, through its OpenAI-compatible endpoint. CHAT_BASE_URL can point at another provider of the same kind. */
export function createChat(env: Env, github: GithubService | null, fetcher: typeof fetch = fetch): ChatService | null {
  const key = env.GROQ_API_KEY;
  if (!key) return null;
  const model = env.CHAT_MODEL;
  // Reasoning settings are only understood by these models.
  const reasoning = model.includes("gpt-oss") ? { reasoning_effort: "low", include_reasoning: false } : {};

  return {
    async transcribe(audio, type, language) {
      const form = new FormData();
      // The provider tells the format by the file name.
      const ext = /mp4|m4a|aac/.test(type) ? "m4a" : type.includes("ogg") ? "ogg" : type.includes("wav") ? "wav" : "webm";
      form.set("file", new Blob([new Uint8Array(audio)], { type }), `question.${ext}`);
      form.set("model", "whisper-large-v3-turbo");
      form.set("language", language);
      // Spells the names it would otherwise guess at.
      form.set("prompt", "Vidyashankar Yadav, HISAAB, SIDI ERP, React, Node.js, Flutter, FastAPI.");
      const res = await fetcher(`${env.CHAT_BASE_URL}/audio/transcriptions`, { method: "POST", headers: { Authorization: `Bearer ${key}` }, body: form, signal: AbortSignal.timeout(30_000) });
      if (!res.ok) throw Object.assign(new Error("transcription error"), { status: res.status });
      return ((await res.json()) as { text?: string }).text?.trim() ?? "";
    },

    async *reply(turns, signal) {
      const asked = turns.filter((t) => t.role === "user").map((t) => t.content);
      const live = github ? (await github.get())?.repos ?? [] : [];
      const repos = live.length && /git|repo|code|कोड/i.test(asked.at(-1)!) ? `\n\nCurrent public GitHub repositories:\n${live.map((r) => `- ${r.name} (${r.language ?? "unknown"}): ${r.description ?? ""} ${r.url}`).join("\n")}` : "";
      const system = `${instructions}\n\n<website_content>\n${summary}\n\n${retrieve(asked.at(-1)!, asked.at(-2))}${repos}\n</website_content>`;

      const res = await fetcher(`${env.CHAT_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model, stream: true, max_completion_tokens: 1200, temperature: 0.4, messages: [{ role: "system", content: system }, ...recent(turns)], ...reasoning }),
        signal: AbortSignal.any([signal, AbortSignal.timeout(45_000)]),
      });
      // The status only: a provider's error text can echo the request.
      if (!res.ok || !res.body) throw Object.assign(new Error("chat provider error"), { status: res.status });

      let buffer = "";
      for await (const part of res.body.pipeThrough(new TextDecoderStream())) {
        buffer += part;
        const lines = buffer.split("\n");
        buffer = lines.pop()!;
        for (const line of lines) {
          const data = line.startsWith("data:") ? line.slice(5).trim() : "";
          if (!data || data === "[DONE]") continue;
          const json = JSON.parse(data) as { choices?: { delta?: { content?: string } }[]; error?: unknown };
          if (json.error) throw new Error("chat provider stream error");
          const text = json.choices?.[0]?.delta?.content;
          if (text) yield text;
        }
      }
    },
  };
}
