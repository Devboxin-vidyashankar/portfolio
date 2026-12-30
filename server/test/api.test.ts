import { describe, expect, it, vi } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { loadEnv } from "../src/config/env.js";
import { createChat } from "../src/services/chat.js";
import { retrieve } from "../src/services/retrieval.js";
import { createGithub } from "../src/services/github.js";

const env = loadEnv({ NODE_ENV: "test", LOG_LEVEL: "silent", CORS_ORIGINS: "https://example.com" });
const good = { name: "Asha Rao", email: "asha@example.com", subject: "New project", message: "We would like to talk about a project.", website: "", elapsed: 9000 };
const setup = (send = vi.fn(async () => {})) => ({ send, app: createApp(env, { mailer: { send }, github: null }) });

describe("contact", () => {
  it("delivers a valid message", async () => {
    const { app, send } = setup();
    expect((await request(app).post("/api/contact").send(good)).status).toBe(202);
    expect(send).toHaveBeenCalledOnce();
  });
  it("reports each invalid field", async () => {
    const { app, send } = setup();
    const r = await request(app).post("/api/contact").send({ ...good, name: "", email: "nope", message: "hi" });
    expect(r.status).toBe(422);
    expect(Object.keys(r.body.error.fields).sort()).toEqual(["email", "message", "name"]);
    expect(send).not.toHaveBeenCalled();
  });
  it("rejects header injection", async () => {
    const { app } = setup();
    expect((await request(app).post("/api/contact").send({ ...good, subject: "Hi\r\nBcc: x@example.com" })).status).toBe(422);
  });
  it.each([{ website: "http://spam.example" }, { elapsed: 200 }])("silently drops bots %o", async (x) => {
    const { app, send } = setup();
    expect((await request(app).post("/api/contact").send({ ...good, ...x })).status).toBe(202);
    expect(send).not.toHaveBeenCalled();
  });
  it("says so when email is not configured", async () => {
    const r = await request(createApp(env, { mailer: null, github: null })).post("/api/contact").send(good);
    expect(r.status).toBe(503);
    expect(r.body.error.message).toContain("not sent");
  });
  it("hides delivery errors from the visitor", async () => {
    const { app } = setup(vi.fn(async () => { throw new Error("smtp secret detail"); }));
    const r = await request(app).post("/api/contact").send(good);
    expect(r.status).toBe(502);
    expect(JSON.stringify(r.body)).not.toContain("secret");
  });
  it("limits repeated sends", async () => {
    const { app } = setup();
    const codes = [];
    for (let i = 0; i < 6; i++) codes.push((await request(app).post("/api/contact").send(good)).status);
    expect(codes).toEqual([202, 202, 202, 202, 202, 429]);
  });
});

describe("platform", () => {
  it("answers health checks with security headers", async () => {
    const r = await request(setup().app).get("/api/health");
    expect(r.body).toEqual({ status: "ok" });
    expect(r.headers["x-powered-by"]).toBeUndefined();
    expect(r.headers["content-security-policy"]).toBeDefined();
  });
  it("allows only configured origins", async () => {
    const { app } = setup();
    expect((await request(app).get("/api/health").set("Origin", "https://example.com")).headers["access-control-allow-origin"]).toBe("https://example.com");
    expect((await request(app).get("/api/health").set("Origin", "https://evil.example")).headers["access-control-allow-origin"]).toBeUndefined();
  });
  it("handles malformed and oversized bodies", async () => {
    const { app } = setup();
    expect((await request(app).post("/api/contact").set("Content-Type", "application/json").send("{oops")).status).toBe(400);
    expect((await request(app).post("/api/contact").send({ ...good, message: "x".repeat(30000) })).status).toBe(413);
  });
  it("returns JSON for unknown paths", async () => {
    expect((await request(setup().app).get("/api/none")).body.error.message).toBe("Not found.");
  });
});

describe("github", () => {
  const repo = (o: object) => ({ name: "a", description: null, language: "TypeScript", html_url: "https://github.com/x/a", pushed_at: null, fork: false, private: false, archived: false, ...o });
  const gh = loadEnv({ NODE_ENV: "test", GITHUB_USERNAME: "x" });
  it("returns public, original repositories and caches them", async () => {
    const f = vi.fn(async () => Response.json([repo({}), repo({ name: "b", fork: true }), repo({ name: "c", private: true })]));
    const s = createGithub(gh, f as unknown as typeof fetch)!;
    expect((await s.get())!.repos.map((r) => r.name)).toEqual(["a"]);
    await s.get();
    expect(f).toHaveBeenCalledOnce();
  });
  it("falls back when GitHub is down", async () => {
    const s = createGithub(gh, (async () => new Response("", { status: 500 })) as unknown as typeof fetch)!;
    const r = await request(createApp(env, { mailer: null, github: s })).get("/api/github");
    expect(r.status).toBe(204);
  });
});

describe("chat", () => {
  const ask = { messages: [{ role: "user", content: "What does he do?" }] };
  const app = (reply: () => AsyncIterable<string>, e = env) => createApp(e, { mailer: null, github: null, chat: { reply, transcribe: async (_a: Buffer, _t: string, language: string) => `heard in ${language}` } });
  const hello = async function* () { yield "Full stack "; yield "development."; };

  it("streams the answer", async () => {
    const r = await request(app(hello)).post("/api/chat").send(ask);
    expect(r.headers["content-type"]).toContain("text/event-stream");
    expect(r.text).toBe('data: {"t":"Full stack "}\n\ndata: {"t":"development."}\n\ndata: {"done":true}\n\n');
  });
  it("rejects a conversation that does not end with the visitor", async () => {
    const r = await request(app(hello)).post("/api/chat").send({ messages: [...ask.messages, { role: "assistant", content: "Hi" }] });
    expect(r.status).toBe(422);
  });
  it("accepts a long Hindi conversation", async () => {
    const messages = [...Array.from({ length: 5 }, () => [{ role: "user", content: "क".repeat(900) }, { role: "assistant", content: "क".repeat(2000) }]).flat(), ...ask.messages];
    expect((await request(app(hello)).post("/api/chat").send({ messages })).status).toBe(200);
  });
  it("turns a recording into text", async () => {
    const r = await request(app(hello)).post("/api/transcribe?lang=hi").set("Content-Type", "audio/webm;codecs=opus").send(Buffer.alloc(5000, 1));
    expect(r.body).toEqual({ text: "heard in hi" });
  });
  it("rejects an empty recording", async () => {
    expect((await request(app(hello)).post("/api/transcribe").set("Content-Type", "audio/webm").send(Buffer.alloc(10))).status).toBe(422);
  });
  it("says so when no key is configured", async () => {
    expect((await request(createApp(env, { mailer: null, github: null })).post("/api/chat").send(ask)).status).toBe(503);
  });
  it("hides provider errors", async () => {
    const r = await request(app(async function* () { throw new Error("secret detail"); })).post("/api/chat").send(ask);
    expect(r.status).toBe(502);
    expect(r.text).not.toContain("secret");
  });
  it("stops at the daily limit", async () => {
    const a = app(hello, { ...env, CHAT_DAILY_LIMIT: 1 });
    await request(a).post("/api/chat").send(ask);
    expect((await request(a).post("/api/chat").send(ask)).status).toBe(429);
  });
});

describe("chat knowledge", () => {
  it.each([["What is HISAAB?", "Project HISAAB"], ["उसकी पढ़ाई क्या है?", "## Education"], ["Which payment gateways can he integrate?", "Razorpay"], ["उसका अनुभव बताओ", "## Experience"]])("finds the details for %s", (q, expected) => {
    expect(retrieve(q)).toContain(expected);
  });
  it("sends Groq a small request and reads its stream", async () => {
    const f = vi.fn(async (_url: string, _init: RequestInit) => new Response('data: {"choices":[{"delta":{"content":"Hello"}}]}\n\ndata: [DONE]\n\n'));
    const chat = createChat(loadEnv({ GROQ_API_KEY: "test" }), null, f as unknown as typeof fetch)!;
    const turns = Array.from({ length: 11 }, (_, i) => ({ role: i % 2 ? "assistant" as const : "user" as const, content: "projects skills ai ".repeat(50) }));
    let out = "";
    for await (const t of chat.reply(turns, new AbortController().signal)) out += t;
    expect(out).toBe("Hello");
    const [url, init] = f.mock.calls[0]!;
    expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
    // Roughly four characters a token, against a limit of 8,000 tokens a minute.
    expect(String(init.body).length).toBeLessThan(22_000);
  });
});
