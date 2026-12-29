import type { Builder } from "../build";
import { scene, type Spec } from "../Diagram";
import { Float, Model } from "../kit";
import { accelerator, base, chart, chip, coin, consoleBox, container, guard, key, laptop, memory, monitor, phone, portal, puck, rackFrame, screw, sheet, storage, unit } from "../parts";
import type { Camera } from "../runtime";
import { builder, documents, gantry, graphBoard, modelBoard, wafers } from "./systems";

/** One scene per technology group. Component ids are skill ids, so choosing a skill finds its part and the other way round. */
const view: Camera = { az: 0.3, pol: 1.05, w: 9.6, h: 5.6, look: [0, 0.75, 0], sweep: 0.3, floor: 0, drift: 0.07 };

/* Frontend: a page taken apart into the layers a browser draws. */
const layer = (b: Builder, screen: "hero" | "card", w: number, h: number, x: number, y: number, z: number) => { b.slab("alu", w + 0.05, h + 0.05, 0.05, 0.04, x, y, z - 0.026); b.face(`screen:${screen}`, w, h, x, y, z + 0.0015); };
const PW = 3.3, PH = PW / 1.6;
const frontend: Spec = {
  id: "frontend", view: { ...view, az: 0.3, pol: 1.14, w: 9.2, h: 5.2, look: [0.1, 1.12, 0.2] },
  items: [
    { id: "nextjs", at: [0, 0, -1.5], w: 2.4, d: 1, tag: [0.9, PH + 0.68, 0], make: (b) => { b.at(0, 0, 0, () => monitor(b, "layout", PW)); b.logo("nextjs", 0.18, 0, 0.5, 0.012, "front"); } },
    { id: "react", at: [0, 0, -0.55], w: 0, tag: [-1.2, 2.24, 0.02], make: (b) => {
      const s = PW / 1024, X = (x: number) => (x - 512) * s, Y = (y: number) => 0.66 + PH - y * s;
      layer(b, "hero", 960 * s, 250 * s, 0, Y(233), 0);
      [184, 512, 840].forEach((x, i) => { layer(b, "card", 304 * s, 220 * s, X(x), Y(496), 0.42 + i * 0.16); b.cyl("steel", 0.012, 1.1 + i * 0.16, X(x), Y(420), i * 0.08 - 0.2, "z", 0.012, 12); });
      for (const x of [-1, 1]) b.cyl("steel", 0.014, 0.95, x * 1.3, Y(233), -0.48, "z", 0.014, 12);
    } },
    { id: "typescript", at: [-3.1, 0, 0.2], ry: 0.42, w: 2, d: 1.4, tag: [-0.5, 1.35, -0.6], make: (b) => laptop(b, "code", 1.95) },
    { id: "javascript", at: [-1.75, 0, 1.65], ry: 0.2, w: 0.7, d: 0.7, tag: [0, 0.32, 0], make: (b) => key(b, "javascript") },
    { id: "tailwind", at: [-0.6, 0, 1.95], ry: 0.2, w: 0.7, d: 0.7, tag: [0, 0.32, 0], make: (b) => key(b, "tailwind", 0.62, "blue") },
    { id: "vite", at: [0.55, 0, 1.85], ry: 0.2, w: 0.7, d: 0.7, tag: [0, 0.32, 0], make: (b) => key(b, "vite") },
    { id: "responsive", at: [2.75, 0, -0.75], ry: 0.12, w: 1.5, d: 0.8, tag: [0.5, 1.22, -0.2], make: (b) => { b.shade(1.7, 0.2, 0, 0, 0, 0.2); b.at(0, 0.02, 0, () => { b.slab("titan", 1.86, 1.24, 0.06, 0.08, 0, 0.62, 0); b.slab("ink", 1.83, 1.21, 0.012, 0.07, 0, 0.62, 0.028); b.face("screen:dashboard", 1.72, 1.075, 0, 0.62, 0.035); }, 0, -0.16); b.at(0, 0, -0.42, () => b.box("alu", 0.7, 0.66, 0.02, 0, 0.31, 0, 0.008), 0, 0.42); } },
    { id: "flutter", at: [2.45, 0, 1.0], ry: 0.3, w: 0.9, d: 0.5, tag: [-0.1, 1.42, -0.15], lead: 5.2, make: (b) => { phone(b, "mobile", 1.4); b.at(0.85, 0, 0.12, () => phone(b, "saath-app", 1.4)); } },
  ],
};

/* Backend: one request, from the gateway through identity checks to the services and out to other systems. */
const U = 0.44, UY = (i: number) => 0.12 + (3 - i) * (U + 0.03);
const backend: Spec = {
  id: "backend", view: { ...view, az: 0.24, pol: 1.08, w: 10.6, h: 5, look: [0, 0.85, 0.1] },
  set: (b) => { b.at(1.3, 0, -0.5, () => rackFrame(b, 2.1, 1.5, 4 * (U + 0.03))); },
  items: [
    { id: "rest", at: [-3.9, 0, 0.6], w: 1.4, d: 0.8, ry: 0.55, tag: [0, 1.62, 0], make: (b) => portal(b, 1.5, 1.6, 0.42, "API gateway") },
    { id: "jwt", at: [-2.15, 0, 0.6], w: 0.95, d: 0.6, ry: 0.3, tag: [0, 0.92, 0], lead: 4.6, make: (b) => guard(b, 0.95, { name: "Authentication" }) },
    { id: "rbac", at: [-0.85, 0, 0.6], w: 0.95, d: 0.6, ry: 0.3, tag: [0, 0.92, 0], lead: 1.6, make: (b) => guard(b, 0.95, { name: "Authorization" }) },
    ...([["node", "Node.js", "compute"], ["express", "Express", "network"], ["python", "Python", "compute"], ["fastapi", "FastAPI", "network"]] as const).map(([id, name, k], i) => ({ id, at: [1.3, UY(i), -0.49] as [number, number, number], slide: true, tag: [1.06, U / 2, 0.7] as [number, number, number], make: (b: Builder) => unit(b, k, 2.1, U, 1.4, { name, logo: id }) })),
    { id: "webhooks", at: [3.7, 0, 1.45], ry: 0.05, w: 1.3, d: 0.9, tag: [0, 1.0, -0.2], make: (b) => consoleBox(b, "api", 1.25, "Webhooks") },
    { id: "integration", at: [4.2, 0, -1.3], ry: 0.1, w: 1.6, d: 0.9, tag: [0, 0.62, 0], make: (b) => { b.shade(1.6, 0.9, 0, 0, 0, 0.2); b.at(0, 0.04, 0, () => unit(b, "gateway", 1.6, 0.5, 0.9, { name: "API adapters" })); } },
  ],
  links: [
    { pts: [[-5.6, 0.05, 0.6], [-4.3, 0.05, 0.6]], live: true }, { pts: [[-3.6, 0.05, 0.6], [-2.6, 0.05, 0.6]], of: ["rest", "jwt"], live: true }, { pts: [[-1.7, 0.05, 0.6], [-1.3, 0.05, 0.6]], live: true },
    { pts: [[-0.4, 0.05, 0.6], [0.05, 0.05, 0.6], [0.05, 0.05, 0.0], [0.3, 0.05, 0.0]], live: true }, { pts: [[2.4, 0.05, 0.0], [2.9, 0.05, 0.0], [2.9, 0.05, 1.45], [3.1, 0.05, 1.45]], of: ["webhooks"] }, { pts: [[2.4, 0.05, -0.9], [3.4, 0.05, -1.2]], of: ["integration"] },
  ],
};

/* Data: the ORM layer in front, cache beside it, stores behind, replica and backup at the far end. */
const database: Spec = {
  id: "database", view: { ...view, az: 0.24, pol: 1.0, w: 10.2, h: 5.7, look: [0.1, 0.72, -0.2] },
  set: (b) => {
    b.at(3.9, 0, -1.55, () => storage(b, 0.42, 3, { name: "Replica" }));
    b.at(3.95, 0, 0.55, () => { b.shade(1.3, 1, 0, 0, 0, 0.2); unit(b, "drives", 1.3, 0.46, 1, {}); b.at(0, 0.47, 0, () => unit(b, "drives", 1.3, 0.46, 1, {})); b.text("Backup", 0.13, 0, 0.95, 0.36, "up", { align: "center" }); });
  },
  items: [
    { id: "mysql", at: [-1.75, 0, -1.55], w: 1.9, d: 1.9, tag: [0, 1.62, 0], make: (b) => { storage(b, 0.72, 7, { name: "MySQL", logo: "mysql" }); } },
    { id: "postgresql", at: [0.35, 0, -1.55], w: 1.8, d: 1.8, tag: [0, 1.32, 0], make: (b) => { storage(b, 0.66, 5, { name: "PostgreSQL", logo: "postgresql" }); } },
    { id: "mongodb", at: [2.25, 0, -1.4], w: 1.4, d: 1.3, tag: [0, 1.1, 0], make: documents },
    { id: "redis", at: [-3.65, 0, 0.75], w: 1.2, d: 1.2, ry: 0.1, tag: [0, 0.85, 0], make: (b) => { memory(b, 4, { name: "Redis cache", logo: "redis", w: 1.24 }); } },
    { id: "prisma", at: [-0.95, 0, 1.45], w: 1.2, d: 1.2, tag: [0, 0.28, 0], make: (b) => { const y = base(b, 1.35, 1.35, { name: "ORM" }); chip(b, 0.95, { logo: "prisma", name: "Prisma", y }); } },
    { id: "sequelize", at: [0.95, 0, 1.45], w: 1.2, d: 1.2, tag: [0, 0.28, 0], make: (b) => { const y = base(b, 1.35, 1.35, { name: "ORM" }); chip(b, 0.95, { logo: "sequelize", name: "Sequelize", y, m: "alu" }); } },
  ],
  links: [
    { pts: [[-3.0, 0.05, 1.0], [-1.7, 0.05, 1.45]], of: ["redis"] }, { pts: [[-1.15, 0.05, 0.75], [-1.15, 0.05, 0.1], [-1.75, 0.05, 0.1], [-1.75, 0.05, -0.55]], of: ["prisma", "mysql"], live: true }, { pts: [[0.75, 0.05, 0.75], [0.75, 0.05, 0.25], [-1.45, 0.05, 0.25], [-1.45, 0.05, -0.55]], of: ["sequelize", "mysql"] },
    { pts: [[1.1, 0.05, 0.75], [1.1, 0.05, 0.1], [0.4, 0.05, 0.1], [0.4, 0.05, -0.65]], of: ["sequelize", "postgresql"] }, { pts: [[1.65, 0.05, 1.45], [2.25, 0.05, 1.45], [2.25, 0.05, -0.65]], of: ["mongodb"] },
    { pts: [[-1.75, 0.05, -2.5], [-1.75, 0.05, -2.95], [3.9, 0.05, -2.95], [3.9, 0.05, -2.2]], of: ["mysql"], live: true }, { pts: [[3.95, 0.05, -0.9], [3.95, 0.05, 0.0]], live: true },
  ],
};

/* DevOps: from a commit to a running, watched service. The gantry is the deployment. */
const devops: Spec = {
  id: "devops", view: { ...view, az: 0.24, pol: 1.07, w: 11.4, h: 5.4, look: [0.3, 1.08, 0] },
  set: (b) => { b.shade(3.3, 1.9, 0.1, 0, -0.35, 0.3); b.plate("titan", 3.3, 1.9, 0.08, 0.08, 0.1, 0.04, -0.35); for (const x of [-1, 1]) for (const z of [-1, 1]) screw(b, 0.1 + x * 1.55, 0.08, -0.35 + z * 0.85); },
  items: [
    { id: "github", at: [-4.1, 0, 0.9], ry: 0.3, w: 1.5, d: 1, tag: [0, 1.15, -0.3], make: (b) => consoleBox(b, "terminal", 1.45, "Git push") },
    { id: "cicd", at: [-2.45, 0, 0.0], ry: 0.2, w: 0.9, d: 0.9, tag: [0, 0.75, 0], make: builder },
    { id: "docker", at: [-0.55, 0.08, 0.15], w: 1.4, d: 0.65, tag: [-0.45, 1.12, 0], make: (b) => { container(b, 1.3, "blue", { name: "web", logo: "docker" }); b.at(0, 0.56, 0, () => container(b, 1.3, "ceramic", {})); } },
    { id: "compose", at: [0.9, 0.08, 0.15], w: 1.4, d: 0.65, tag: [0.35, 0.56, 0.2], lead: 1.4, make: (b) => { container(b, 1.3, "titan", { name: "api", logo: "docker" }); } },
    { id: "dokploy", at: [0.1, 0, -0.75], w: 2.6, d: 1.6, tag: [0.1, 2.62, 0], make: (b) => { gantry(b); b.at(0.1, 1.12, 0, () => container(b, 1.25, "copper", { name: "release" })); } },
    { id: "nginx", at: [2.7, 0, 0.35], ry: 0.55, w: 1.2, d: 0.7, tag: [0, 1.42, 0], make: (b) => { portal(b, 1.25, 1.4, 0.4, "Nginx"); b.logo("nginx", 0.24, 0, 0.62, 0.012, "front", "printw"); } },
    { id: "cloudflare", at: [4.35, 0, 1.0], w: 1.2, d: 1.2, tag: [0, 0.34, 0], make: (b) => puck(b, 0.62, "cloudflare", "Edge") },
    { id: "linux", at: [2.75, 0, -1.7], ry: 0.15, w: 1.5, d: 1.1, tag: [0, 1.42, 0], make: (b) => { rackFrame(b, 1.4, 1.1, 1.08); b.at(0, 0.12, 0, () => unit(b, "drives", 1.4, 0.32, 1)); b.at(0, 0.48, 0, () => unit(b, "network", 1.4, 0.32, 1)); b.at(0, 0.84, 0, () => unit(b, "compute", 1.4, 0.32, 1, { name: "Linux", logo: "linux" })); } },
    { id: "monitoring", at: [4.75, 0, -1.2], ry: 0.05, w: 1, d: 0.7, tag: [0, 1.55, 0], make: (b) => monitor(b, "logs", 1.75) },
  ],
  links: [
    { pts: [[-3.3, 0.05, 0.6], [-2.95, 0.05, 0.1]], live: true }, { pts: [[-1.95, 0.05, 0.0], [-1.55, 0.05, 0.0]], live: true }, { pts: [[1.75, 0.05, 0.35], [2.25, 0.05, 0.35]], live: true }, { pts: [[3.1, 0.05, 0.6], [3.75, 0.05, 1.0]], live: true },
    { pts: [[1.75, 0.05, -0.9], [2.0, 0.05, -1.2]], of: ["linux", "docker"] }, { pts: [[3.55, 0.05, -1.6], [4.4, 0.05, -1.4]], of: ["monitoring"] },
  ],
};

/* AI: documents and history go in on the left, the model sits in the middle, agent tooling on the right. */
const ai: Spec = {
  id: "ai", view: { ...view, az: 0.22, pol: 1.0, w: 10.8, h: 5.4, look: [0.2, 0.5, -0.15] },
  items: [
    { id: "rag", at: [-4.1, 0, 0.95], ry: 0.35, w: 1.3, d: 0.9, tag: [0, 1.15, 0], make: (b) => { b.at(-0.2, 0, -0.35, () => sheet(b, "report", 1.05)); b.at(0.1, 0, 0.05, () => sheet(b, "form", 1.05)); } },
    { id: "llamaindex", at: [-3.85, 0, -1.25], w: 1.2, d: 1.2, tag: [0, 1.05, 0], make: (b) => { storage(b, 0.46, 3, { name: "Index" }); } },
    { id: "ml", at: [-1.95, 0, -1.6], ry: 0.15, w: 1.8, d: 0.9, tag: [0, 1.32, 0], make: wafers },
    { id: "llm", at: [-0.05, 0, 0.35], w: 3.1, d: 2.5, tag: [0, 0.62, -0.3], make: modelBoard },
    { id: "forecasting", at: [0.75, 0, -1.95], ry: 0.15, w: 1.7, d: 0.6, tag: [0.2, 1.2, 0], make: (b) => chart(b, [0.4, 0.55, 0.48, 0.7, 0.64, 0.82, 0.9, 1.02], 1.6, 0.4, { ghost: 5 }) },
    { id: "python", at: [2.55, 0, -1.5], ry: 0.1, w: 1.5, d: 1, tag: [0.2, 0.46, 0], lead: 3, make: (b) => { b.shade(1.5, 1); unit(b, "compute", 1.5, 0.44, 1, { name: "Python", logo: "python" }); } },
    { id: "langgraph", at: [2.75, 0, 0.55], w: 1.8, d: 1.4, tag: [0, 0.35, 0], lead: 1.5, make: graphBoard },
    { id: "langchain", at: [4.75, 0, 0.85], ry: 0.1, w: 0.7, d: 1.7, tag: [0, 0.5, 0], make: (b) => { b.shade(0.7, 1.7); b.plate("alu", 0.7, 1.75, 0.08, 0.08, 0, 0.04, 0); ["Prompt", "Model", "Tool"].forEach((t, i) => { const z = -0.55 + i * 0.55; b.plate(i === 1 ? "blue" : "ceramic", 0.52, 0.4, 0.2, 0.06, 0, 0.18, z); b.text(t, 0.11, 0, 0.283, z, "up", { align: "center", m: i === 1 ? "printw" : "print" }); if (i) b.box("copper", 0.16, 0.05, 0.18, 0, 0.18, z - 0.275, 0.012); }); } },
    { id: "agents", at: [4.55, 0, -1.2], w: 1.1, d: 0.9, tag: [0, 0.42, 0], make: (b) => { b.shade(1.1, 0.9); accelerator(b, 1.1, 0.9, { name: "Agent" }); } },
  ],
  links: [
    { pts: [[-3.95, 0.05, 0.4], [-3.95, 0.05, -0.55]], of: ["rag", "llamaindex"], live: true }, { pts: [[-3.15, 0.05, -1.0], [-2.5, 0.05, -1.0], [-2.5, 0.05, 0.3], [-1.65, 0.05, 0.3]], of: ["rag", "llamaindex", "llm"], live: true },
    { pts: [[-1.6, 0.05, -1.15], [-1.6, 0.05, -0.6], [-1.0, 0.05, -0.6]], of: ["ml", "llm"] }, { pts: [[-1.0, 0.05, -1.8], [-0.2, 0.05, -1.85]], of: ["ml", "forecasting"] }, { pts: [[1.65, 0.05, -1.7], [1.75, 0.05, -1.6]], of: ["python", "forecasting"] },
    { pts: [[1.55, 0.05, 0.5], [1.8, 0.05, 0.5]], live: true }, { pts: [[3.7, 0.05, 0.8], [4.2, 0.05, 1.0]], of: ["langchain"] }, { pts: [[3.3, 0.05, -0.2], [3.3, 0.05, -1.1], [3.95, 0.05, -1.1]], of: ["agents"] },
  ],
};

/* Integrations: the outside services, each as the thing it stands for at the counter. */
const integrations: Spec = {
  id: "integrations", view: { ...view, az: 0.24, pol: 1.07, w: 9.6, h: 4.7, look: [0, 0.78, 0] },
  items: [
    { id: "razorpay", at: [-3.6, 0, 0.5], ry: 0.35, w: 1.1, d: 1.5, tag: [0, 0.75, -0.3], make: (b) => { b.shade(0.95, 1.4); b.at(0, 0.05, 0, () => { b.plate("ink", 0.92, 1.45, 0.22, 0.12, 0, 0.14, 0); b.at(0, 0.25, -0.38, () => { b.slab("ink", 0.86, 0.5, 0.07, 0.06, 0, 0.2, 0); b.slab("blue", 0.74, 0.4, 0.01, 0.04, 0, 0.2, 0.034); b.logo("razorpay", 0.2, -0.17, 0.2, 0.041, "front", "printw"); b.text("Pay", 0.17, -0.02, 0.2, 0.041, "front", { m: "printw" }); }, 0, -0.75); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) b.plate(r === 3 ? (c === 0 ? "#c2413f" : c === 2 ? "#1e8f62" : "ceramic") : "ceramic", 0.19, 0.12, 0.04, 0.03, (c - 1) * 0.24, 0.265, 0.02 + r * 0.165); }, 0, 0.09); b.at(0.34, 0.2, -0.86, () => { b.plate("blue", 0.8, 0.52, 0.02, 0.05, 0, 0, 0); b.box("gold", 0.12, 0.006, 0.09, -0.2, 0.012, 0, 0.002); }, 0.1); } },
    { id: "otp", at: [-1.75, 0, 1.0], ry: 0.35, w: 0.8, d: 0.5, tag: [0, 1.36, -0.15], make: (b) => phone(b, "cafe", 1.35) },
    { id: "msg91", at: [-2.0, 0, -1.3], w: 1.1, d: 1.1, tag: [0, 0.34, 0], make: (b) => puck(b, 0.56, null, "SMS") },
    { id: "firebase", at: [0.05, 0, -0.35], ry: 0.3, w: 1.1, d: 0.6, tag: [0, 1.12, 0], make: (b) => { guard(b, 1.1, { name: "Sign-in" }); b.logo("firebase", 0.13, -0.32, 0.93, 0.246, "front", "printw"); } },
    { id: "shopify", at: [1.75, 0, 1.0], ry: 0.35, w: 1, d: 0.6, tag: [0, 1.32, 0], make: (b) => { b.shade(0.95, 0.5); b.box("ceramic", 0.95, 1.05, 0.46, 0, 0.525, 0, 0.02); b.box("titan", 0.96, 0.03, 0.47, 0, 1.05, 0, 0.006); b.logo("shopify", 0.46, 0, 0.55, 0.232, "front"); for (const z of [-0.14, 0.14]) b.ring("copper", 0.2, 0.016, 0, 1.05, z, "front", Math.PI); } },
    { id: "puppeteer", at: [3.7, 0, 0.35], ry: 0.2, w: 1.5, d: 1.1, tag: [0, 1.45, -0.3], make: (b) => { b.shade(1.4, 1.05); b.plate("ceramic", 1.4, 1.05, 0.5, 0.12, 0, 0.27, 0); b.box("ink", 1.05, 0.05, 0.3, 0, 0.53, -0.18, 0.012); b.box("ink", 1.05, 0.1, 0.02, 0, 0.24, 0.525, 0.006); b.at(0, 0.53, -0.22, () => { b.box("paper", 0.72, 0.96, 0.012, 0, 0.42, 0, 0.003); b.face("screen:invoice", 0.71, 0.95, 0, 0.42, 0.0075); }, 0, -0.2); b.text("PDF", 0.16, -0.58, 0.41, 0.527); b.box("ledg", 0.06, 0.03, 0.01, 0.56, 0.41, 0.527, 0.004); } },
    { id: "external", at: [2.3, 0, -1.55], ry: 0.1, w: 1.9, d: 1, tag: [0, 0.62, 0], make: (b) => { b.shade(1.9, 1); b.at(0, 0.03, 0, () => unit(b, "gateway", 1.9, 0.52, 1, { name: "Provider APIs" })); } },
  ],
  links: [
    { pts: [[-3.2, 0.05, -0.3], [-3.2, 0.05, -2.45], [2.3, 0.05, -2.45], [2.3, 0.05, -2.1]], of: ["razorpay", "external"] }, { pts: [[-1.7, 0.05, -0.55], [-1.75, 0.05, 0.7]], of: ["otp", "msg91"], live: true }, { pts: [[-1.35, 0.05, 1.0], [-0.6, 0.05, 1.0], [-0.4, 0.05, 0.0]], of: ["otp", "firebase"], live: true }, { pts: [[0.7, 0.05, -0.6], [1.3, 0.05, -1.4]], of: ["firebase", "external"] }, { pts: [[2.3, 0.05, -1.0], [1.9, 0.05, 0.6]], of: ["shopify", "external"] }, { pts: [[3.0, 0.05, -1.1], [3.6, 0.05, -0.3]], of: ["puppeteer", "external"] },
  ],
  extra: <Float position={[-3.0, 1.35, 1.55]} amp={0.05}><group rotation={[1.2, 0.3, 0]}><Model id="int-coin" make={(b) => coin(b, 0.24, 0.05)} /></group></Float>,
};

export const techScenes = { "tech:frontend": scene(frontend), "tech:backend": scene(backend), "tech:database": scene(database), "tech:devops": scene(devops), "tech:ai": scene(ai), "tech:integrations": scene(integrations) };
