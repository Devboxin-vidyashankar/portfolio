import type { ReactNode } from "react";
import type { Builder, V3 } from "../build";
import { scene, type Item, type Link, type Spec } from "../Diagram";
import { Float, Model, Spin } from "../kit";
import { base, chart, chip, coin, laptop, memory, monitor, phone, puck, storage, unit } from "../parts";
import type { Camera } from "../runtime";
import { documents, modelBoard } from "./systems";
import * as P from "./props";

/** One scene per project, built around the thing the product is about. Ids match data/projectParts.ts. */
const mysql = (n = 4, name = "MySQL", logo = "mysql") => (b: Builder) => { storage(b, 0.52, n, { name, logo }); };
const make = (id: string, view: Partial<Camera>, items: Item[], wires: string[] = [], set?: (b: Builder) => void, extra?: ReactNode) => {
  const at = new Map(items.map((i) => [i.id, i.at]));
  // "a>b" runs along x first, "a^b" along z first. Cables start and end underneath the components.
  const links: Link[] = wires.map((w) => {
    const z = w.includes("^"), [a, b] = w.split(z ? "^" : ">"), [x1, , z1] = at.get(a)!, [x2, , z2] = at.get(b)!, y = 0.045;
    const pts: V3[] = Math.abs(x1 - x2) < 0.05 || Math.abs(z1 - z2) < 0.05 ? [[x1, y, z1], [x2, y, z2]] : [[x1, y, z1], z ? [x1, y, z2] : [x2, y, z1], [x2, y, z2]];
    return { pts, live: true, r: 0.036 };
  });
  const spec: Spec = { id: `p-${id}`, view: { az: 0.3, pol: 1.05, w: 8.6, h: 5, look: [0, 0.75, 0], sweep: 0.28, floor: 0, drift: 0.07, ...view }, items, links, set, extra };
  return [`project:${id}`, scene(spec)] as const;
};

export const projectScenes = Object.fromEntries([
  /* Accounts leave the office machine one way, fill a book per company, and become a forecast. */
  make("hisaab", { w: 9.6, h: 4.9, look: [0.05, 0.92, 0], az: 0.26 }, [
    { id: "tally", at: [-4.0, 0, 0.1], ry: 0.35, w: 0.9, d: 1.4, tag: [0, 1.4, 0], make: P.tower },
    { id: "connector", at: [-2.5, 0, 0.75], ry: 0.12, w: 1.2, d: 0.8, tag: [0, 0.68, 0], make: P.valve },
    { id: "companies", at: [-0.8, 0, 1.35], ry: 0.3, w: 1.5, d: 1.1, tag: [0, 0.8, 0], make: (b) => { b.shade(1.5, 1.05); b.at(0, 0.01, 0, () => P.book(b, 1.5, 0.24, 1.05, "blue", "Company A")); b.at(0.03, 0.26, 0, () => P.book(b, 1.42, 0.22, 1, "ceramic", "Company B"), 0.1); b.at(-0.02, 0.49, 0, () => P.book(b, 1.36, 0.24, 0.96, "titan", "Company C"), -0.08); } },
    { id: "dashboard", at: [0.35, 0, -1.0], ry: 0.06, w: 1.6, d: 0.8, tag: [-0.6, 2.42, 0], make: (b) => monitor(b, "hisaab", 3.0) },
    { id: "db", at: [-2.35, 0, -1.35], w: 1.4, d: 1.4, tag: [0, 1.12, 0], make: mysql() },
    { id: "api", at: [1.35, 0, 1.25], ry: 0.12, w: 1.5, d: 1, tag: [0.2, 0.52, 0], make: P.service("API", "express", "network") },
    { id: "forecast", at: [3.35, 0, 0.35], ry: 0.2, w: 2.2, d: 0.9, tag: [0.2, 1.45, 0], make: (b) => { b.on("alu", 2.3, 0.12, 1, 0, 0, 0, 0.03); b.text("Statsmodels, Scikit-learn", 0.09, 0, 0.06, 0.502, "front", { align: "center" }); b.at(0, 0.12, 0, () => chart(b, [0.42, 0.52, 0.47, 0.66, 0.6, 0.78, 0.86, 0.97, 1.1], 2, 0.42, { ghost: 6, h: 1.1 })); } },
  ], ["tally>connector", "connector^db", "db>dashboard", "api^dashboard", "companies>api", "api>forecast"]),

  /* Three clients around one API, so the same order is the same record everywhere. */
  make("saathgrow", { w: 9, h: 5.1, look: [0.1, 0.85, 0], az: 0.28 }, [
    { id: "admin", at: [-2.9, 0, -0.35], ry: 0.5, w: 2, d: 1.4, tag: [-0.2, 1.35, -0.6], make: (b) => laptop(b, "saath-admin", 2.1) },
    { id: "site", at: [0.0, 0, -1.55], ry: 0.12, w: 1.4, d: 0.8, tag: [0, 2.15, 0], make: (b) => monitor(b, "saath-site", 2.6) },
    { id: "app", at: [2.75, 0, 0.75], ry: 0.12, w: 1.8, d: 0.6, tag: [0, 1.95, -0.2], make: (b) => { b.at(-0.5, 0, 0, () => phone(b, "saath-app", 1.9)); b.at(0.55, 0, -0.25, () => phone(b, "mobile", 1.75), -0.12); } },
    { id: "api", at: [0.1, 0, 0.55], w: 1.7, d: 1.7, tag: [0, 0.5, 0], make: (b) => { const y = base(b, 1.7, 1.7, { name: "REST API", h: 0.18 }); b.plate("mask", 1.6, 1.6, 0.03, 0.05, 0, y + 0.015, 0); chip(b, 1.05, { name: "Express", logo: "express", y: y + 0.03 }); for (const x of [-1, 1]) for (let i = 0; i < 3; i++) b.on(i === 1 ? "copper" : "ink", 0.14, 0.1, 0.3, x * 0.68, y + 0.03, (i - 1) * 0.42, 0.012); } },
    { id: "wallet", at: [-1.6, 0, 1.75], ry: 0.3, w: 1.3, d: 0.6, tag: [0, 1.0, 0], make: (b) => { P.wallet(b); b.at(0.95, 0, 0.12, () => P.coins(b, [3, 5, 2])); } },
    { id: "orders", at: [1.35, 0, 1.95], ry: 0.4, w: 1, d: 0.8, tag: [0, 0.98, 0], make: (b) => { P.parcel(b, 0.95, 0.55, 0.7); b.at(0.06, 0.555, 0, () => P.parcel(b, 0.62, 0.4, 0.5), 0.3); } },
    { id: "db", at: [2.9, 0, -1.55], w: 1.4, d: 1.4, tag: [0, 1.12, 0], make: mysql() },
  ], ["admin>api", "site>api", "app>api", "api^db", "wallet^api", "orders^api"]),

  /* A car on the lift, with everything the visit touches around it. */
  make("garage-master", { w: 9.2, h: 5.2, look: [0.05, 0.98, 0], az: 0.36, pol: 1.1 }, [
    { id: "vehicle", at: [-0.35, 0, 0], ry: 0.12, w: 3.4, d: 2.2, tag: [0.1, 2.0, 0], make: P.carLift },
    { id: "job", at: [-3.0, 0, 1.2], ry: 0.4, w: 1, d: 0.6, tag: [0, 1.22, -0.25], make: (b) => P.clipboard(b, "form") },
    { id: "stock", at: [-3.35, 0, -1.4], ry: 0.3, w: 1.8, d: 0.6, tag: [0, 1.6, 0], make: (b) => P.shelf(b) },
    { id: "dashboard", at: [2.75, 0, -1.25], ry: -0.05, w: 1.3, d: 0.8, tag: [0, 1.98, 0], make: (b) => monitor(b, "garage", 2.35) },
    { id: "db", at: [3.9, 0, 0.45], w: 1.3, d: 1.3, tag: [0, 1.0, 0], make: mysql(3) },
    { id: "invoice", at: [2.2, 0, 1.45], ry: 0.2, w: 1.4, d: 1, tag: [0, 1.4, -0.3], make: (b) => P.printer(b, "invoice", "Invoice") },
  ], ["job>vehicle", "stock>vehicle", "vehicle>dashboard", "dashboard>db", "invoice>db"]),

  /* Stories go through the press, into the cache, and out to readers. */
  make("news-portal", { w: 10.2, h: 5, look: [0.2, 0.9, 0], az: 0.24 }, [
    { id: "editor", at: [-3.85, 0, 0.75], ry: 0.4, w: 1.8, d: 1.2, tag: [-0.1, 1.2, -0.5], make: (b) => laptop(b, "news-admin", 1.85) },
    { id: "api", at: [-3.2, 0, -1.35], ry: 0.15, w: 1.5, d: 1, tag: [0, 0.52, 0], make: P.service("FastAPI", "fastapi") },
    { id: "press", at: [-0.65, 0, 0.0], w: 3.3, d: 1.6, tag: [-0.5, 1.72, 0], make: P.press },
    { id: "cache", at: [1.75, 0, 1.55], w: 1.3, d: 1.1, tag: [0, 0.82, 0], make: (b) => { memory(b, 4, { name: "Cache", logo: "redis", w: 1.24 }); } },
    { id: "edge", at: [3.35, 0, 0.75], w: 1.1, d: 1.1, tag: [0, 0.34, 0], make: (b) => puck(b, 0.56, "cloudflare", "Edge") },
    { id: "site", at: [2.7, 0, -1.35], ry: 0.02, w: 1.4, d: 0.8, tag: [0, 2.05, 0], make: (b) => monitor(b, "news", 2.45) },
    { id: "app", at: [4.75, 0, 0.55], ry: 0.12, w: 0.9, d: 0.5, tag: [0, 1.55, -0.15], make: (b) => phone(b, "news-app", 1.55) },
  ], ["editor^api", "api>press", "press^cache", "cache>edge", "edge^site", "edge>app"]),

  /* An admit card is only issued after three checks, so the cards pass three gates. */
  make("sidi-erp", { w: 10, h: 5.1, look: [0.1, 0.92, 0], az: 0.3 }, [
    { id: "portal", at: [0.1, 0, -1.55], ry: 0.06, w: 1.4, d: 0.8, tag: [0, 2.3, 0], make: (b) => monitor(b, "erp", 2.8) },
    { id: "students", at: [-3.85, 0, -0.75], ry: 0.3, w: 1.2, d: 1.1, tag: [0, 1.82, 0], make: P.cabinet },
    { id: "exam", at: [-1.9, 0, 0.85], w: 0.6, d: 1.4, tag: [0, 1.44, 0], make: P.gate("Exam") },
    { id: "permission", at: [-0.3, 0, 0.85], w: 0.6, d: 1.4, tag: [0, 1.44, 0], make: P.gate("Permit") },
    { id: "dues", at: [1.3, 0, 0.85], w: 0.6, d: 1.4, tag: [0, 1.44, 0], make: P.gate("No dues") },
    { id: "admit", at: [3.75, 0, 0.9], ry: 0.2, w: 1.7, d: 1.1, tag: [0, 1.25, 0], make: (b) => { b.shade(1.6, 1); b.plate("alu", 1.6, 1.05, 0.12, 0.08, 0, 0.06, 0); for (let i = 0; i < 6; i++) P.card(b, "admit", 1.25, (i % 2) * 0.015, 0.12 + i * 0.018, 0.05); b.at(0, 0.24, -0.35, () => { b.box("paper", 1.35, 0.93, 0.014, 0, 0.5, 0, 0.003); b.face("screen:admit", 1.33, 0.915, 0, 0.5, 0.0085); }, 0, -0.16); } },
    { id: "notify", at: [3.3, 0, -1.35], w: 1, d: 1, tag: [0, 0.75, 0], make: P.bell },
  ], ["students>exam", "portal>notify"], (b) => { b.at(-0.35, 0, 0.85, () => P.belt(b, 5.1)); for (const x of [-2.55, -1.1, 0.5, 1.85]) P.card(b, "admit", 0.74, x, 0.373, 0.85); }),

  /* Several feeds, one adapter, one agreed match. */
  make("bcci-toss-line", { w: 9.6, h: 4.9, look: [0.1, 0.75, 0], az: 0.3, pol: 1.02 }, [
    { id: "feeds", at: [-4.0, 0, 0], ry: 0.3, w: 1.4, d: 2.6, tag: [0, 0.98, -0.8], make: (b) => { ["Feed A", "Feed B", "Feed C"].forEach((t, i) => b.at(0, 0, (i - 1) * 0.95, () => { b.shade(1.1, 0.62); b.at(0, 0.03, 0, () => unit(b, "network", 1.1, 0.34, 0.62, { name: t })); b.cyl("steel", 0.016, 0.5, 0.4, 0.6, -0.1); b.ball(i === 2 ? "copper" : "blue", 0.04, 0.4, 0.86, -0.1); })); } },
    { id: "adapter", at: [-2.45, 0, 0.15], w: 1.1, d: 1.1, tag: [0, 0.32, 0], make: (b) => { const y = base(b, 1.15, 1.15, { name: "Adapter" }); chip(b, 0.8, { name: "Map", m: "blue", y }); } },
    { id: "match", at: [0.55, 0, 0.55], w: 4.6, d: 2.7, tag: [-1.5, 0.92, 0], make: P.pitch },
    { id: "review", at: [0.0, 0, -1.75], ry: 0.1, w: 1.3, d: 0.8, tag: [0, 2.0, 0], make: (b) => monitor(b, "match", 2.35) },
    { id: "db", at: [2.35, 0, -1.75], w: 1.3, d: 1.3, tag: [0, 1.0, 0], make: mysql(3) },
    { id: "app", at: [3.85, 0, 0.6], ry: 0.05, w: 1, d: 0.6, tag: [0, 1.92, -0.2], make: (b) => phone(b, "match-app", 1.95) },
  ], ["feeds>adapter", "adapter>match", "review>db", "db>app"]),

  /* Paper in, judged by a model and by rules, a report out. */
  make("ai-forms-analyst", { w: 9.8, h: 5.5, look: [0.05, 0.5, 0.2], az: 0.28, pol: 1.0 }, [
    { id: "forms", at: [-3.35, 0, 0.35], w: 2, d: 1, tag: [-0.5, 1.42, -0.2], make: (b) => { P.belt(b, 2.1, 1.0); for (const x of [-0.05, 0.62]) b.at(x, 0.374, 0, () => { b.on("paper", 0.6, 0.014, 0.8, 0, 0, 0, 0.003); b.face("screen:form", 0.59, 0.79, 0, 0.0155, 0, "up"); }); b.at(-0.7, 0.37, -0.05, () => { for (let i = 0; i < 5; i++) b.at(0, 0, -0.2 + i * 0.09, () => { b.box("paper", 0.72, 0.96, 0.012, 0, 0.48, 0, 0.003); if (i === 4) b.face("screen:form", 0.71, 0.95, 0, 0.48, 0.0075); }, 0, -0.2); }); } },
    { id: "ai", at: [0.0, 0, 0.1], w: 3.1, d: 2.5, tag: [0, 0.4, -0.2], make: modelBoard },
    { id: "rules", at: [0.25, 0, 2.15], ry: 0.12, w: 1.9, d: 1.15, tag: [0.3, 0.32, 0], make: P.ruleDesk },
    { id: "dashboard", at: [1.15, 0, -1.9], ry: 0.05, w: 1.4, d: 0.8, tag: [0, 1.95, 0], make: (b) => monitor(b, "dashboard", 2.3) },
    { id: "report", at: [3.45, 0, 0.35], ry: 0.15, w: 1.4, d: 1, tag: [0, 1.42, -0.3], make: (b) => P.printer(b, "report", "Report") },
  ], ["forms>ai", "rules^ai", "ai^dashboard", "ai>report"]),

  /* Campaigns hold ad sets, ad sets hold ads: three trays, one on the other. */
  make("ad-campaigner", { w: 9, h: 4.9, look: [0.05, 0.95, 0], az: 0.34, pol: 1.03 }, [
    { id: "campaigns", at: [0, 0, 0.25], w: 3.7, d: 2.5, tag: [-1.65, 0.36, 0.8], make: (b) => { b.shade(3.6, 2.4); P.tier(b, 3.6, 2.4, 0.32, "alu", "Campaign"); } },
    { id: "sets", at: [0, 0.32, 0.15], w: 0, tag: [1.35, 0.32, 0.4], make: (b) => { for (const x of [-0.75, 0.75]) b.at(x, 0, 0, () => { b.shade(1.3, 1.6, 0, 0, 0, 0.12); P.tier(b, 1.36, 1.7, 0.28, "blue", "Ad set"); }); } },
    { id: "ads", at: [0, 0.6, 0.05], w: 0, tag: [0.45, 0.95, 0], make: (b) => { [-1.05, -0.45, 0.45, 1.05].forEach((x, i) => b.at(x, 0, i % 2 ? -0.28 : 0.18, () => P.adStand(b, i === 1), 0.1)); } },
    { id: "dashboard", at: [-3.1, 0, 0.1], ry: 0.5, w: 1.9, d: 1.3, tag: [-0.1, 1.3, -0.5], make: (b) => laptop(b, "ads", 1.95) },
    { id: "preview", at: [2.9, 0, 0.95], ry: 0.1, w: 1, d: 0.5, tag: [0, 1.72, -0.2], make: (b) => phone(b, "ad", 1.75) },
    { id: "db", at: [2.95, 0, -1.4], w: 1.4, d: 1.4, tag: [0, 1.0, 0], make: documents },
  ], ["dashboard>campaigns", "campaigns>preview", "db>campaigns"]),

  /* A town in relief with every surveyed site pinned. */
  make("survey-app", { w: 9, h: 5, look: [0.05, 0.85, 0], az: 0.3, pol: 1.0 }, [
    { id: "map", at: [0, 0, 0.35], w: 3.6, d: 2.5, tag: [-0.35, 1.1, -0.15], make: (b) => { P.terrain(b); ([["blue", -1.1, 0.75, 0.8], ["#1e8f62", -0.38, -0.2, 0.75], ["blue", 0.55, 0.8, 0.7], ["copper", 1.15, -0.7, 0.85], ["#1e8f62", 1.3, 0.75, 0.65]] as const).forEach(([m, x, z, h]) => b.at(x, 0.18, z, () => P.pin(m, h)(b))); } },
    { id: "capture", at: [-2.9, 0, 0.9], ry: 0.3, w: 1, d: 0.6, tag: [0, 1.82, -0.2], make: (b) => phone(b, "survey", 1.85) },
    { id: "banner", at: [-2.7, 0, -1.4], ry: 0.25, w: 1.7, d: 0.5, tag: [0, 1.85, 0], make: P.hoarding },
    { id: "admin", at: [1.35, 0, -1.75], ry: 0.02, w: 1.4, d: 0.8, tag: [0, 2.1, 0], make: (b) => monitor(b, "map", 2.45) },
    { id: "db", at: [3.35, 0, 0.35], w: 1.4, d: 1.4, tag: [0, 1.0, 0], make: documents },
  ], ["banner^capture", "capture>map", "map>db", "admin>db"]),

  /* Dealers on one side, their orders and payouts on the other. */
  make("pump-partner", { w: 9.8, h: 5.4, look: [0.1, 0.75, 0.1], az: 0.32 }, [
    { id: "dealers", at: [-2.9, 0, 0.35], ry: 0.35, w: 2.6, d: 1.2, tag: [0, 1.25, 0], make: (b) => { b.at(-0.75, 0, -0.1, () => P.shopfront(b, "Dealer 1", "blue", 1.25)); b.at(0.75, 0, 0.1, () => P.shopfront(b, "Dealer 2", "copper", 1.25)); } },
    { id: "api", at: [0.0, 0, 1.15], ry: 0.1, w: 1.6, d: 1, tag: [0, 0.52, 0], make: P.service("Express", "express", "gateway") },
    { id: "admin", at: [0.35, 0, -1.15], ry: 0.06, w: 1.5, d: 0.8, tag: [0, 2.25, 0], make: (b) => monitor(b, "partners", 2.7) },
    { id: "orders", at: [-1.1, 0, 2.1], ry: 0.4, w: 0.9, d: 0.8, tag: [0, 0.65, 0], make: (b) => { P.parcel(b, 0.9, 0.6, 0.7); } },
    { id: "payouts", at: [2.2, 0, 1.6], ry: 0.2, w: 1.3, d: 0.8, tag: [0, 0.68, 0], make: (b) => { const y = base(b, 1.4, 0.95, { name: "Payouts" }); b.at(0, y, -0.02, () => P.coins(b, [6, 9, 4])); } },
    { id: "db", at: [3.35, 0, -0.55], w: 1.6, d: 1.6, tag: [0, 1.15, 0], make: (b) => { storage(b, 0.58, 4, { name: "PostgreSQL", logo: "postgresql" }); } },
  ], ["dealers>api", "orders>api", "admin^api", "api>db", "payouts>db"]),

  /* The product on its plinth, the shopping around it. */
  make("heyglow", { w: 9.4, h: 5.7, look: [0.1, 0.62, 0.2], az: 0.24, pol: 1.08 }, [
    { id: "store", at: [-0.35, 0, -1.4], ry: 0.04, w: 1.6, d: 0.8, tag: [-0.8, 2.3, 0], make: (b) => monitor(b, "shop", 2.8) },
    { id: "product", at: [-0.2, 0, 0.65], ry: 0.18, w: 1.7, d: 1.7, tag: [0, 1.8, 0], make: P.bottle },
    { id: "wishlist", at: [-1.95, 0, 0.9], ry: 0.3, w: 1, d: 0.8, tag: [0, 1.05, 0], make: P.heart },
    { id: "recommend", at: [-3.35, 0, -0.55], ry: 0.3, w: 1.9, d: 0.8, tag: [0, 0.85, 0], make: (b) => { b.shade(1.9, 0.75); b.plate("alu", 1.9, 0.75, 0.12, 0.08, 0, 0.06, 0); b.at(0, 0.12, 0, () => { b.at(-0.62, 0, 0, () => P.jar(b, "#e3a98f", "ceramic")); b.at(-0.12, 0, 0, () => P.tube(b, "ceramic")); b.at(0.27, 0, 0, () => P.tube(b, "#d65a78")); b.at(0.68, 0, 0, () => P.jar(b, "ceramic", "gold")); }); } },
    { id: "cart", at: [1.9, 0, 0.45], ry: 0.35, w: 1.5, d: 0.9, tag: [0, 1.1, 0], make: P.cart },
    { id: "checkout", at: [2.35, 0, -1.35], ry: 0.1, w: 1.5, d: 1, tag: [0, 0.52, 0], make: P.service("Checkout", "shopify", "gateway") },
    { id: "tracking", at: [2.65, 0, 1.9], ry: 0.1, w: 2.5, d: 0.75, tag: [0.4, 0.52, 0], make: P.track },
  ], ["store>checkout"]),

  /* A counter, with the two ways of signing in next to it. */
  make("fb-cafe", { w: 7.8, h: 4.4, look: [0.05, 0.8, 0], az: 0.3 }, [
    { id: "cafe", at: [-1.95, 0, -0.5], ry: 0.3, w: 1.9, d: 1.1, tag: [0, 1.6, 0], make: P.espresso },
    { id: "app", at: [0.35, 0, 0.35], ry: 0.12, w: 1.1, d: 0.6, tag: [0, 2.12, -0.2], make: (b) => { phone(b, "cafe", 2.15); b.at(-0.95, 0, 0.55, () => P.cup(b, 1.5)); } },
    { id: "google", at: [2.05, 0, -0.75], ry: 0.12, w: 1.1, d: 0.8, tag: [0, 1.12, 0], make: P.signIn("google", "Google") },
    { id: "otp", at: [2.15, 0, 0.95], ry: 0.15, w: 1.35, d: 0.75, tag: [0, 0.34, 0], make: P.otp },
    { id: "firebase", at: [3.55, 0, 0.15], w: 1.1, d: 1.1, tag: [0, 0.34, 0], make: (b) => puck(b, 0.55, "firebase", "Firebase") },
  ], ["app>google", "app>otp", "google>firebase", "otp>firebase"]),

  /* The moment before anyone knows the result. */
  make("toss-app", { w: 7, h: 4.2, look: [0, 1.0, 0], az: 0.26, pol: 1.1 }, [
    { id: "app", at: [-1.15, 0, 0], ry: 0.3, w: 1.2, d: 0.6, tag: [0, 2.22, -0.2], make: (b) => phone(b, "toss", 2.25) },
    { id: "coin", at: [1.0, 0, 0.55], w: 1.5, d: 1.5, tag: [0.5, 1.95, 0], make: (b) => { b.shade(1.5, 1.5); b.cyl("alu", 0.75, 0.14, 0, 0.07, 0, "y", 0.75, 96); b.cyl("#4c9064", 0.68, 0.03, 0, 0.15, 0, "y", 0.68, 96); b.ring("led", 0.72, 0.01, 0, 0.142, 0); } },
    { id: "data", at: [2.05, 0, -1.25], ry: 0.12, w: 1.5, d: 1, tag: [0, 0.52, 0], make: P.service("Match data", undefined, "network") },
  ], ["data>app"], undefined, <Float position={[1.0, 1.35, 0.55]} amp={0.12}><Spin axis="x" speed={1.5}><group rotation={[0, 0, 0.25]}><Model id="toss-coin" make={(b) => coin(b, 0.55, 0.09, "gold", "vy")} /></group></Spin></Float>),
]);
