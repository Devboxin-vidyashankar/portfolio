import { useRef, type ReactNode } from "react";
import * as THREE from "three";
import { defineBoard } from "../boards";
import type { Builder, V3 } from "../build";
import { Cable, Model, Rise } from "../kit";
import { chip, fins, monitor, phone, screw, slots, storage } from "../parts";
import { Anchor, clock, ease, Pick, useStageFrame, type Camera } from "../runtime";

/**
 * The engineering core: one computing unit, drawn in full detail and used four times. The hero shows it running, About takes it
 * apart, Process assembles it step by step, and Contact shows it closed and ready.
 */
const S = 4.2, IN = S - 0.26;
const board = defineBoard("core", {
  w: 3.86, d: 3.86, scale: 530,
  routes: [
    ...[-0.62, 0.22, 1.06].flatMap((z) => [{ pts: [[-0.6, 0.1 + z * 0.35], [-0.98, 0.1 + z * 0.35], [-0.98, z], [-1.28, z]] as [number, number][], n: 6, gap: 0.042 }, { pts: [[0.6, 0.1 + z * 0.35], [1.14, 0.1 + z * 0.35], [1.14, z], [1.28, z]] as [number, number][], n: 6, gap: 0.042 }]),
    { pts: [[0, 0.75], [0, 1.24]], n: 11, gap: 0.05 }, { pts: [[-0.35, 0.75], [-0.35, 1.72], [-1.3, 1.72]], n: 5, gap: 0.045 }, { pts: [[0.35, 0.75], [0.35, 1.72], [1.35, 1.72]], n: 5, gap: 0.045 },
  ],
  pads: [[0, 1.77, 0.5, 0.16, 12, 2], [-1.55, -1.5, 0.3, 0.5, 4, 7], [1.55, -1.5, 0.3, 0.5, 4, 7]],
  marks: [[0, 0.1, 1.6, 1.6], [-1.5, -0.62, 0.66, 0.66], [-1.5, 0.22, 0.66, 0.66], [-1.5, 1.06, 0.66, 0.66], [1.5, -0.62, 0.66, 0.66], [1.5, 0.22, 0.66, 0.66], [1.5, 1.06, 0.66, 0.66]],
});
/** Outline drawing for the first step of the process: the unit as a plan. */
const plan = defineBoard("plan", { w: 5, d: 5, scale: 200, routes: [{ pts: [[-2.1, 2.1], [2.1, 2.1], [2.1, -2.1], [-2.1, -2.1], [-2.1, 2.1]], n: 1, gap: 0.05 }, { pts: [[-0.7, 0.8], [0.7, 0.8], [0.7, -0.6], [-0.7, -0.6], [-0.7, 0.8]], n: 1, gap: 0.05 }], marks: [[0, 0.1, 1.9, 1.9], [-1.5, 0.22, 0.6, 2.4], [1.5, 0.22, 0.6, 2.4], [0, 1.4, 1.3, 0.4], [0, -1.4, 2.7, 0.8], [0, 0, 4.6, 4.6]] });

const chassis = (b: Builder) => {
  b.shade(S, S, 0, 0, 0, 0.5);
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.cyl("rubber", 0.22, 0.1, x * 1.6, 0.05, z * 1.6);
  b.plate("titan", S - 0.1, S - 0.1, 0.1, 0.46, 0, 0.13, 0);
  b.plate("alu", S, S, 0.74, 0.5, 0, 0.53, 0, [{ w: IN, d: IN, r: 0.38 }]);
  // Parting line with a light in it.
  b.plate("ink", S + 0.006, S + 0.006, 0.05, 0.503, 0, 0.3, 0, [{ w: IN, d: IN, r: 0.38 }]);
  b.plate("led", S + 0.012, S + 0.012, 0.016, 0.505, 0, 0.3, 0, [{ w: IN, d: IN, r: 0.38 }]);
  for (const s of [-1, 1]) slots(b, 22, 2.6, 0.3, s * (S / 2 + 0.001), 0.6, 0, 0.118, true);
  slots(b, 22, 2.6, 0.3, 0, 0.6, -S / 2 - 0.001, 0.118);
  // Front ports.
  const z = S / 2;
  b.slab("ink", 1.72, 0.27, 0.02, 0.06, 0.45, 0.6, z);
  [-0.22, -0.02].forEach((x) => { b.slab("steel", 0.15, 0.07, 0.016, 0.034, x, 0.6, z + 0.006, [{ w: 0.11, d: 0.034, r: 0.016 }]); });
  [0.22, 0.44, 0.66].forEach((x, i) => { b.box("titan", 0.18, 0.17, 0.02, x, 0.6, z + 0.004, 0.008); b.box("ink", 0.13, 0.11, 0.012, x, 0.595, z + 0.012, 0.004); b.box("gold", 0.09, 0.014, 0.01, x, 0.63, z + 0.016, 0.002); b.box(i % 2 ? "led" : "ledg", 0.026, 0.014, 0.008, x + 0.06, 0.67, z + 0.014, 0.002); });
  b.box("titan", 0.3, 0.1, 0.02, 0.98, 0.6, z + 0.004, 0.02); b.box("ink", 0.25, 0.055, 0.012, 0.98, 0.6, z + 0.011, 0.01);
  b.cyl("steel", 0.09, 0.03, 1.6, 0.6, z + 0.012, "z"); b.ring("led", 0.112, 0.009, 1.6, 0.6, z + 0.006, "front");
  b.logo("vy", 0.2, -1.5, 0.6, z + 0.003); b.text("Engineering Core", 0.135, -1.28, 0.6, z + 0.003);
};

const mainboard = (b: Builder) => {
  b.plate("mask", 3.86, 3.86, 0.06, 0.34, 0, 0, 0);
  b.face(board, 3.86 - 0.02, 3.86 - 0.02, 0, 0.0315, 0, "up");
  const y = 0.032;
  for (const x of [-1, 1]) for (const z of [-1, 1]) screw(b, x * 1.74, y, z * 1.74, 0.06);
  // Processor socket.
  b.plate("titan", 1.62, 1.62, 0.09, 0.08, 0, y + 0.045, 0.1, [{ w: 1.3, d: 1.3, r: 0.05 }]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) screw(b, x * 0.73, y + 0.09, 0.1 + z * 0.73, 0.045);
  // Power stage: chokes and capacitors beside the socket.
  for (let i = 0; i < 7; i++) { const z = -0.52 + i * 0.205; b.shade(0.12, 0.15, -0.955, y, z, 0.05); b.box("titan", 0.13, 0.12, 0.16, -0.955, y + 0.06, z, 0.02); }
  for (let i = 0; i < 9; i++) { const x = -0.72 + i * 0.18; b.cyl("alu", 0.055, 0.17, x, y + 0.085, -0.86, "y", 0.055, 20); b.cyl("ink", 0.056, 0.02, x, y + 0.012, -0.86, "y", 0.056, 20); }
  // Small parts, scattered on a grid the way pick-and-place machines leave them.
  for (let i = 0; i < 60; i++) { const x = ((i * 37) % 41) / 41 * 3.3 - 1.65, z = ((i * 59) % 43) / 43 * 3.3 - 1.65; if (Math.abs(x) < 1.15 && z > -1.8 && z < 1.05) continue; if (Math.abs(Math.abs(x) - 1.5) < 0.38 && z > -1 && z < 1.4) continue; b.box(i % 3 ? "ink" : "paper", 0.07, 0.035, 0.04, x, y + 0.018, z, 0.006); b.box("steel", 0.09, 0.02, 0.036, x, y + 0.012, z, 0.004); }
  // Edge connectors behind the front ports.
  b.box("ink", 0.62, 0.17, 0.2, 0.46, y + 0.085, 1.74, 0.015); b.box("alu", 0.42, 0.13, 0.2, -0.12, y + 0.065, 1.74, 0.015); b.box("ink", 0.3, 0.12, 0.18, 0.98, y + 0.06, 1.74, 0.015);
  // Clock battery.
  b.cyl("ink", 0.2, 0.04, -1.5, y + 0.02, -1.42); b.cyl("steel", 0.17, 0.05, -1.5, y + 0.04, -1.42, "y", 0.17, 40);
};
const processor = (b: Builder) => { chip(b, 1.28, { logo: "vy", name: "VY Core" }); };
const cooler = (b: Builder) => {
  b.at(0, 0, -1.42, () => { fins(b, 2.7, 0.52, 0.78, 34, "alu", 0.06); });
  for (const x of [-0.42, -0.14, 0.14, 0.42]) b.pipe("copper", [[x * 0.9, 0.17, -0.42], [x, 0.17, -0.72], [x * 2.2, 0.3, -1.05], [x * 2.2, 0.3, -1.76]], 0.052, 0.16);
  b.box("copper", 1.05, 0.04, 0.2, 0, 0.165, -0.45, 0.012);
};
/** A sealed function module: a named part under a glass cover. */
const tile = (b: Builder, logo: string, blue = false) => {
  b.shade(0.58, 0.58, 0, 0, 0, 0.09);
  b.plate("alu", 0.6, 0.6, 0.07, 0.06, 0, 0.035, 0); b.plate(blue ? "blue" : "ceramic", 0.44, 0.44, 0.13, 0.05, 0, 0.135, 0); b.box("led", 0.46, 0.012, 0.46, 0, 0.078, 0, 0.004);
  b.logo(logo, 0.28, 0, 0.203, 0, "up", blue ? "printw" : "print");
  b.plate("glass", 0.55, 0.55, 0.22, 0.05, 0, 0.18, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.cyl("steel", 0.022, 0.014, x * 0.255, 0.076, z * 0.255, "y", 0.022, 14);
};
const rows = [-0.62, 0.22, 1.06];
const client = (b: Builder) => ["react", "nextjs", "flutter"].forEach((l, i) => b.at(-1.5, 0, rows[i], () => tile(b, l, i === 0)));
const services = (b: Builder) => ["node", "python", "docker"].forEach((l, i) => b.at(1.5, 0, rows[i], () => tile(b, l, i === 0)));
const data = (b: Builder) => {
  for (let i = 0; i < 2; i++) b.at(0, 0, 1.32 + i * 0.27, () => { b.shade(1.16, 0.2, 0, 0, 0, 0.05); b.box("mask", 1.2, 0.03, 0.22, 0, 0.05, 0, 0.006); b.box(i ? "alu" : "titan", 1.0, 0.05, 0.215, 0.04, 0.085, 0, 0.01); b.box("gold", 0.06, 0.034, 0.2, -0.59, 0.05, 0, 0.004); b.logo(i ? "mysql" : "postgresql", 0.15, -0.32, 0.112, 0, "up", i ? "print" : "printw"); b.text(i ? "MySQL" : "PostgreSQL", 0.105, -0.2, 0.112, 0, "up", { m: i ? "print" : "printw" }); });
  for (let i = 0; i < 3; i++) { const x = 0.87 + i * 0.13; b.box("ink", 0.08, 0.07, 1.36, x, 0.035, 0.1, 0.01); b.box("mask", 0.022, 0.4, 1.28, x, 0.25, 0.1, 0.004); b.box(i === 1 ? "blue" : "alu", 0.055, 0.31, 1.3, x, 0.28, 0.1, 0.014); b.box("led", 0.04, 0.02, 1.26, x, 0.445, 0.1, 0.005); }
};
const bezel = (b: Builder) => {
  b.plate("alu", S, S, 0.09, 0.5, 0, 0, 0, [{ w: 3.66, d: 3.66, r: 0.3 }]);
  b.plate("steel", 3.68, 3.68, 0.03, 0.31, 0, 0.012, 0, [{ w: 3.6, d: 3.6, r: 0.28 }]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) screw(b, x * 1.86, 0.045, z * 1.86, 0.055);
};
/** Glass deck with a machined ring around the processor, graduated like an instrument. */
const deck = (b: Builder) => {
  b.plate("glass", 3.78, 3.78, 0.07, 0.34, 0, 0, 0, [{ r: 1.02, z: 0.1 }]);
  b.plate("steel", 2.3, 2.3, 0.09, 1.149, 0, 0.012, 0.1, [{ r: 0.99 }]);
  b.plate("titan", 2.04, 2.04, 0.13, 1.019, 0, 0.012, 0.1, [{ r: 0.955 }]);
  b.ring("led", 0.96, 0.01, 0, 0.078, 0.1);
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2, l = i % 6 ? 0.045 : 0.085; b.at(0, 0.0585, 0.1, () => b.box("ink", 0.01, 0.003, l, 0, 0, 1.115 - l / 2, 0.001), a); }
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { b.cyl("steel", 0.075, 0.05, x * 1.66, 0.05, z * 1.66); b.cyl("ink", 0.03, 0.01, x * 1.66, 0.078, z * 1.66, "y", 0.03, 6); }
  b.text("Interface", 0.12, -1.66, 0.037, 1.36, "up", { m: "printb" }); b.text("Data", 0.12, 1.66, 0.037, 1.36, "up", { m: "printb", align: "right" });
};
const posts = (b: Builder) => { for (const x of [-1, 1]) for (const z of [-1, 1]) { b.cyl("steel", 0.035, 1, x * 1.66, 0.5, z * 1.66, "y", 0.035, 24); } };

/** A layer of the unit. It drops into place when shown. */
function Layer({ y, show = true, x = 0, children }: { y: number; show?: boolean; x?: number; children: ReactNode }) {
  const g = useRef<THREE.Group>(null), k = useRef(show ? 1 : 0);
  useStageFrame(() => {
    k.current = ease(k.current, show ? 1 : 0, 6);
    const o = g.current!;
    o.position.y = ease(o.position.y, y, 5) ; o.position.x = ease(o.position.x, x, 5);
    o.children[0].position.y = (1 - k.current) * 1.5; o.children[0].scale.setScalar(0.86 + 0.14 * k.current);
    o.visible = k.current > 0.06;
  });
  return <group ref={g} position={[x, y, 0]}><group>{children}</group></group>;
}

interface UnitProps { gap?: number[]; show?: (part: number) => boolean; lid?: number }
/** Heights of the seven parts when closed, and how far `gap` lifts each. */
const rest = [0, 0.36, 0.44, 0.39, 0.39, 0.39, 0.39, 0.945, 1.03];
function Unit({ gap = [], show = () => true, lid = 0 }: UnitProps) {
  const y = (i: number) => rest[i] + (gap[i] ?? 0);
  const post = useRef<THREE.Group>(null);
  useStageFrame(() => { const h = Math.max(0.001, lid); const g = post.current!; g.scale.y = ease(g.scale.y, h, 5); g.visible = g.scale.y > 0.05; });
  const l = (i: number, id: string, make: (b: Builder) => void, z = 0) => <Layer y={y(i)} show={show(i)}><Model id={`core-${id}`} make={make} position={[0, 0, z]} /></Layer>;
  return (
    <group>
      {l(0, "chassis", chassis)}{l(1, "board", mainboard)}{l(2, "cpu", processor, 0.1)}{l(3, "client", client)}{l(4, "services", services)}{l(5, "data", data)}{l(6, "cooler", cooler)}{l(7, "bezel", bezel)}
      <group ref={post} position-y={y(7) + 0.04} scale={[1, 0.001, 1]}><Model id="core-posts" make={posts} /></group>
      <Layer y={y(8) + lid} show={show(8)}><Model id="core-deck" make={deck} /></Layer>
    </group>
  );
}

/* ---------- hero ---------- */
export const heroView = ({ narrow }: { narrow?: boolean }): Camera => (narrow
  ? { az: 0.62, pol: 0.98, w: 9.4, h: 6.6, look: [0.35, 0.55, 0], sweep: 0.4, floor: 0, drift: 0.12, reach: 5 }
  : { az: 0.62, pol: 1.0, w: 23, h: 11.8, look: [0, 0.6, 0], sweep: 0.45, floor: 0, shift: [0.215, -0.215], drift: 0.12, reach: 6 });
export function HeroCore({ narrow }: { narrow?: boolean }) {
  const open = useRef(0), unit = useRef<THREE.Group>(null), deckRef = useRef<THREE.Group>(null);
  useStageFrame((rt) => {
    // Scrolling away lifts the glass deck off the unit.
    open.current = THREE.MathUtils.clamp(-rt.progress * 1.4, 0, 1);
    deckRef.current!.position.y = open.current * 1.5 + Math.sin(clock.t * 0.7) * 0.025;
    deckRef.current!.rotation.y = Math.sin(clock.t * 0.22) * 0.03 + open.current * 0.35;
  });
  return (
    <group>
      <Rise from={0.4}><group ref={unit}><Unit show={(i) => i !== 8} lid={0} /></group></Rise>
      <Rise i={2} from={1.6} position={[0, 1.05, 0]}><group ref={deckRef}><Model id="core-deck" make={deck} /></group></Rise>
      <Rise i={3} position={[3.7, 0, -0.9]} rotation-y={0.62}><Model id="hero-db" make={(b) => { storage(b, 0.6, 5, { name: "Database", logo: "postgresql" }); }} /></Rise>
      <Rise i={4} position={[-1.35, 0, -3.75]} rotation-y={0.52}><Model id="hero-screen" make={(b) => { monitor(b, "dashboard", 2.5); }} /></Rise>
      {!narrow && <Rise i={5} position={[-0.55, 0, 3.45]} rotation-y={0.72}><Model id="hero-phone" make={(b) => phone(b, "mobile", 1.35)} /></Rise>}
      <Cable pts={[[1.2, 0.2, -2], [1.2, 0.06, -2.6], [2.9, 0.06, -2.6], [2.9, 0.06, -1.1], [3.3, 0.06, -0.9]]} r={0.04} />
      <Cable pts={[[-0.6, 0.2, -2], [-0.6, 0.06, -2.7], [-1.2, 0.06, -2.9], [-1.2, 0.06, -3.4]]} r={0.04} />
    </group>
  );
}

/* ---------- about ---------- */
export const aboutView = ({ active = -1 }: { active?: number }): Camera => ({ az: 0.66, pol: 1.14, w: 6.4, h: 8.3, look: [0, 3.15 - (active < 0 ? 0 : (active - 1.5) * 0.12), 0], sweep: 0.5, floor: 0, drift: 0.1, reach: 5.6 });
/** Exploded view. Each of the four disciplines is a layer, and the chosen one gets more room. */
export function Exploded({ active = -1 }: { active?: number }) {
  // Top to bottom: interface deck, processor, mainboard with modules, chassis.
  const room = [0, 1, 2].map((i) => (active === i || active === i + 1 ? 0.28 : active < 0 ? 0 : -0.14));
  const board = 1.5 + room[2], cpu = board + 1.55 + room[1], top = cpu + 1.3 + room[0];
  const hit = (i: number, y: number, h: number) => <Pick id={String(i)}><mesh position-y={y} visible={false}><boxGeometry args={[S, h, S]} /></mesh></Pick>;
  return (
    <group>
      <Unit gap={[0, board, cpu, board, board, board, cpu, top, top + 0.42]} />
      {hit(0, 1.2 + top, 0.9)}{hit(1, 0.7 + cpu, 0.9)}{hit(2, 0.5 + board, 0.7)}{hit(3, 0.5, 1)}
      <Anchor id="l0" at={[2.1, 1.2 + top, 2.1]} /><Anchor id="l1" at={[0.75, 0.6 + cpu, 0.85]} /><Anchor id="l2" at={[1.9, 0.45 + board, 1.9]} /><Anchor id="l3" at={[2.1, 0.6, 2.1]} />
    </group>
  );
}

/* ---------- process ---------- */
export const processView = ({ active = 0 }: { active?: number }): Camera => ({ az: 0.6 + active * 0.02, pol: 0.98, w: active >= 10 ? 8.6 : 7.4, h: active >= 10 ? 7 : 6.2, look: [active >= 10 ? 0.4 : 0, 0.7, active >= 10 ? -0.6 : 0], sweep: 0.12, floor: 0, drift: 0.08, reach: 5.4 });
/** Eleven steps, each adding the part that step is responsible for. */
export function Assembly({ active = 0 }: { active?: number }) {
  const from = [1, 1, 5, 4, 5, 2, 6, 8, 3];
  const probe: V3[] = [[2.9, 0.4, 0.6], [2.9, 1.35, 0.6], [1.5, 1.35, 0.22], [1.5, 0.75, 0.22]];
  return (
    <group>
      <Model id="plan" make={(b) => { b.shade(5.2, 5.2, 0, 0, 0, 0.3); b.plate("alu", 5.3, 5.3, 0.05, 0.12, 0, 0.026, 0); b.face(plan, 5, 5, 0, 0.0535, 0, "up"); }} />
      <group position-y={0.05}><Unit show={(i) => active >= from[i]} lid={active >= 3 && active < 8 ? 0.55 : 0} /></group>
      <Layer y={0.05} show={active === 7}><Model id="probe" make={(b) => { b.at(2.95, 0, 0.6, () => { b.plate("ink", 0.5, 0.8, 0.4, 0.06, 0, 0.2, 0); b.box("ledg", 0.3, 0.02, 0.04, 0, 0.41, 0.2, 0.004); b.text("Test", 0.14, 0, 0.402, -0.1, "up", { m: "printw", align: "center" }); }); b.cyl("gold", 0.03, 0.4, 1.5, 0.72, 0.22, "y", 0.03, 16); b.cyl("ink", 0.07, 0.4, 1.5, 1.05, 0.22, "y", 0.07, 20); }} /><Cable pts={probe} r={0.035} live /></Layer>
      <Layer y={0.05} show={active >= 9}><Model id="uplink" make={(b) => { b.shade(1.0, 0.8, 3.1, 0, 1.2, 0.2); b.at(3.1, 0, 1.2, () => { b.plate("ink", 1.0, 0.8, 0.26, 0.1, 0, 0.14, 0); b.logo("cloudflare", 0.36, 0, 0.272, -0.08, "up", "printw"); b.box("ledg", 0.5, 0.02, 0.012, 0, 0.14, 0.4, 0.004); }); }} /><Cable pts={[[2.1, 0.45, 1.2], [2.6, 0.15, 1.2]]} r={0.045} live /></Layer>
      <Layer y={0} show={active >= 10}><Model id="watch" make={(b) => b.at(1.2, 0, -3.7, () => { monitor(b, "logs", 2.7); }, 0.35)} /></Layer>
    </group>
  );
}

/* ---------- contact ---------- */
export const closedView: Camera = { az: 0.55, pol: 1.12, w: 7.6, h: 5.6, look: [0, 0.55, 0], sweep: 0.4, floor: 0, drift: 0.14, reach: 4.6 };
export const Closed = () => <Unit />;
