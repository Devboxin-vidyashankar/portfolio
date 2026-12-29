import { describe, expect, it, vi } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { loadEnv } from "../src/config/env.js";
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
