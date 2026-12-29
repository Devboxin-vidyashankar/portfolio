import { useMemo } from "react";
import { architectureLayers, architectureLinks } from "@/data/architecture";
import type { Builder, V3 } from "../build";
import { Cable, Model, Part, Rise } from "../kit";
import { chip, container, guard, base, memory, monitor, phone, portal, puck, screw, storage, unit } from "../parts";
import { Anchor, type Camera } from "../runtime";
import { agentCard, builder, documents, gantry, graphBoard, modelBoard, wafers } from "./systems";

/**
 * The stack as a machined stair. A request enters at the top and works its way down, one step per layer.
 * Cables follow the surface of the steps, so every connection can be traced.
 */
const W = 11.4, D = 2.3, RISE = 0.62, n = architectureLayers.length;
const deck = (i: number) => ({ y: (n - i) * RISE, z: (i - (n - 1) / 2) * D });
const spot = new Map<string, V3>(), row = new Map<string, number>();
architectureLayers.forEach((l, i) => l.nodes.forEach((o, k) => {
  const gap = Math.min(2.5, (W - 2.6) / l.nodes.length);
  spot.set(o.id, [(k - (l.nodes.length - 1) / 2) * gap + 0.45, deck(i).y, deck(i).z - 0.1]); row.set(o.id, i);
}));

const small = (s: number, make: (b: Builder) => void) => (b: Builder) => { b.at(0, 0, 0, () => make(b), 0, 0, 0, s); };
const service = (name: string, logo: string, kind: "compute" | "network") => (b: Builder) => { b.shade(1.5, 1); b.at(0, 0.03, 0, () => unit(b, kind, 1.5, 0.46, 1, { name, logo })); };
const models: Record<string, (b: Builder) => void> = {
  react: (b) => { monitor(b, "dashboard", 1.55); },
  nextjs: (b) => { monitor(b, "saath-site", 1.55); },
  flutter: (b) => { b.at(-0.36, 0, 0, () => phone(b, "mobile", 1.15)); b.at(0.36, 0, 0.1, () => phone(b, "news-app", 1.15)); },
  requests: (b) => portal(b, 1.2, 1.15, 0.4, "Requests"),
  auth: (b) => { guard(b, 0.9, { name: "Identity" }); },
  authorization: (b) => { guard(b, 0.9, { name: "Permissions" }); },
  routing: (b) => { b.shade(1.6, 0.95); b.at(0, 0.03, 0, () => unit(b, "gateway", 1.6, 0.46, 0.95, { name: "Router" })); },
  express: service("Express", "express", "network"), node: service("Node.js", "node", "compute"), python: service("Python", "python", "compute"), fastapi: service("FastAPI", "fastapi", "network"),
  logic: (b) => { const y = base(b, 1.2, 1.1, {}); chip(b, 0.82, { name: "Rules", m: "blue", y }); },
  mysql: small(0.66, (b) => { storage(b, 0.72, 5, { name: "MySQL", logo: "mysql" }); }), postgresql: small(0.66, (b) => { storage(b, 0.72, 4, { name: "PostgreSQL", logo: "postgresql" }); }),
  mongodb: small(0.88, documents), redis: small(0.92, (b) => { memory(b, 4, { name: "Redis", logo: "redis", w: 1.24 }); }),
  ml: small(0.92, wafers), llm: small(0.52, modelBoard), langgraph: small(0.86, graphBoard), agents: agentCard("Agent"),
  docker: (b) => { container(b, 1.35, "blue", { name: "image", logo: "docker" }); b.at(0, 0.58, 0, () => container(b, 1.35, "ceramic")); },
  dokploy: small(0.62, (b) => { gantry(b); b.at(0.1, 1.12, 0, () => container(b, 1.25, "copper", { name: "release" })); }),
  nginx: (b) => { portal(b, 1.1, 1.15, 0.36, "Nginx"); b.logo("nginx", 0.2, 0, 0.52, 0.012, "front", "printw"); }, cloudflare: (b) => puck(b, 0.56, "cloudflare", "Edge"), cicd: builder,
};

const steps = (b: Builder) => {
  b.shade(W, D * n, 0, 0, 0, 0.7);
  architectureLayers.forEach((l, i) => {
    const { y, z } = deck(i);
    b.box("ceramic", W, y - 0.06, D, 0, (y - 0.06) / 2, z, 0.03);
    b.box("alu", W + 0.06, 0.07, D + 0.05, 0, y - 0.035, z + 0.01, 0.02);
    b.box("led", W - 0.3, 0.012, 0.012, 0, y - 0.085, z + D / 2 + 0.003, 0.004);
    b.text(String(i + 1), 0.4, -W / 2 + 0.26, y - RISE / 2 - 0.05, z + D / 2 + 0.004, "front", { m: "printb" });
    b.text(l.name, 0.27, -W / 2 + 0.68, y - RISE / 2 - 0.05, z + D / 2 + 0.004);
    for (const x of [-1, 1]) { screw(b, x * (W / 2 - 0.16), y, z - D / 2 + 0.2); screw(b, x * (W / 2 - 0.16), y, z + D / 2 - 0.16); }
    // Seats machined into the deck.
    for (const o of l.nodes) { const [x, , sz] = spot.get(o.id)!; b.plate("titan", 1.78, 1.36, 0.012, 0.08, x, y + 0.002, sz); }
  });
};

/** Cable route over the surface: along a deck, or down the risers, passing at the side when it skips a layer. */
function route(a: string, b: string): V3[] {
  const [x1, y1, z1] = spot.get(a)!, [x2, y2, z2] = spot.get(b)!, i = row.get(a)!, j = row.get(b)!, h = 0.035;
  if (i === j) return [[x1 + Math.sign(x2 - x1) * 0.8, y1 + h, z1 + 0.35], [x2 - Math.sign(x2 - x1) * 0.8, y2 + h, z2 + 0.35]];
  const edge = (k: number) => deck(k).z + D / 2 + 0.06, y = (k: number) => deck(k).y + h;
  // Neighbouring cables leave at slightly different places, so parallel runs stay apart.
  const o1 = Math.sign(x2 - x1) * 0.28, o2 = -Math.sign(x2 - x1) * 0.28;
  if (j === i + 1) return [[x1 + o1, y1 + h, z1 + 0.6], [x1 + o1, y1 + h, edge(i)], [x1 + o1, y2 + h, edge(i)], [x1 + o1, y2 + h, edge(i) + 0.16], [x2 + o2, y2 + h, edge(i) + 0.16], [x2 + o2, y2 + h, z2 - 0.6]];
  const side = W / 2 - 0.42, p: V3[] = [[x1 + 0.3, y1 + h, z1 + 0.6], [x1 + 0.3, y1 + h, z1 + 0.86], [side, y1 + h, z1 + 0.86]];
  for (let k = i; k < j; k++) p.push([side, y(k), edge(k)], [side, y(k + 1), edge(k)]);
  p.push([side, y(j), edge(j - 1) + 0.3], [x2 + 0.3, y(j), edge(j - 1) + 0.3], [x2 + 0.3, y(j), z2 - 0.6]);
  return p;
}

interface Props { active?: string; layer?: number; narrow?: boolean }
export const labView = ({ active, layer = -1, narrow }: Props): Camera => {
  const s = active ? spot.get(active) : undefined;
  if (narrow && s) return { az: 0.3, pol: 1.0, w: 5.6, h: 4.8, look: [s[0], s[1] + 0.35, s[2]], sweep: 0.15, floor: 0, reach: 9 };
  if (layer < 0) return { az: 0.52, pol: 0.94, w: 20.5, h: 13.8, look: [0, 1.0, 0.5], sweep: 0.14, floor: 0, reach: 9, shift: [-0.13, 0], drift: 0.05 };
  const { y, z } = deck(layer);
  return { az: 0.2, pol: 1.0, w: 16.6, h: 5.8, look: [0.2, y + 0.35, z], sweep: 0.1, floor: 0, reach: 9, shift: [-0.13, -0.02], drift: 0.04 };
};

export function Lab({ active = "requests" }: Props) {
  const lines = useMemo(() => architectureLinks.map(([a, b]) => ({ a, b, pts: route(a, b) })), []);
  return (
    <group>
      <Model id="lab-steps" make={steps} />
      {architectureLayers.map((l, i) => (
        <group key={l.id}>
          <Anchor id={`layer-${l.id}`} at={[-W / 2 + 0.6, deck(i).y, deck(i).z]} />
          {l.nodes.map((o, k) => (
            <Rise key={o.id} i={i * 0.8 + k * 0.4}>
              <Part id={o.id} at={spot.get(o.id)!} on={o.id === active} w={1.78} d={1.36} lift={0.1}><Model id={`lab-${o.id}`} make={models[o.id]} /><Anchor id={o.id} at={[0, tops[o.id] ?? 0.6, 0]} /></Part>
            </Rise>
          ))}
        </group>
      ))}
      {lines.map((l) => { const live = l.a === active || l.b === active; return <Cable key={l.a + l.b} pts={l.pts} r={live ? 0.042 : 0.026} live={live} fillet={0.1} />; })}
    </group>
  );
}
/** Where the callouts start, by the height of each model. */
const tops: Record<string, number> = { react: 1.3, nextjs: 1.3, flutter: 1.15, requests: 1.15, auth: 0.86, authorization: 0.86, routing: 0.5, logic: 0.3, mysql: 0.86, postgresql: 0.76, mongodb: 0.95, redis: 0.75, ml: 1.1, llm: 0.2, langgraph: 0.3, agents: 0.35, docker: 1.1, dokploy: 1.6, nginx: 1.15, cloudflare: 0.33, cicd: 0.5 };
