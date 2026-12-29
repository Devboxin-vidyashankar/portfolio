import type { Builder, V3 } from "../build";
import { Cable, Model, Part, Rise } from "../kit";
import { base, chip, consoleBox, memory, monitor, screw, sheet, storage } from "../parts";
import { Anchor, type Camera } from "../runtime";
import { agentCard } from "./systems";

/** A request moving through an orchestrated team of agents, laid out as one processing line on a common carrier. */
interface Props { step?: number; route?: number[]; focus?: string; narrow?: boolean }
const L = 16.4;
interface Station { at: V3; step: number; w: number; d: number; tag: V3; make: (b: Builder) => void }
const stations: Record<string, Station> = {
  s0: { at: [-7.1, 0.1, 0.1], step: 0, w: 1.5, d: 1.1, tag: [0, 1.2, -0.3], make: (b) => consoleBox(b, "prompt", 1.5, "Input") },
  s1: { at: [-4.3, 0.1, 0.1], step: 1, w: 2.1, d: 2.1, tag: [0, 0.75, 0], make: (b) => {
    const y = base(b, 2.1, 2.1, { h: 0.18 }); b.plate("mask", 2, 2, 0.03, 0.05, 0, y + 0.015, 0);
    chip(b, 1.25, { name: "Orchestrator", logo: "langgraph", y: y + 0.03 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) { b.on("titan", 0.26, 0.24, 0.26, x * 0.82, y + 0.03, z * 0.82, 0.03); screw(b, x * 0.82, y + 0.27, z * 0.82); }
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { b.cyl("alu", 0.055, 0.17, (i - 2) * 0.21, y + 0.115, s * 0.86, "y", 0.055, 18); }
  } },
  mem: { at: [-4.3, 0.1, -2.5], step: 1, w: 1.35, d: 1.1, tag: [0, 0.8, 0], make: (b) => { memory(b, 5, { name: "Context", w: 1.35 }); } },
  s2: { at: [-1.7, 0.1, 0.1], step: 2, w: 1.35, d: 2.0, tag: [0, 0.68, 0], make: (b) => {
    // One slot in, three lanes out.
    const y = base(b, 1.35, 2.0, { h: 0.14 }); b.box("ceramic", 1.1, 0.42, 1.75, 0, y + 0.21, 0, 0.05); b.box("ink", 0.02, 0.2, 0.3, -0.552, y + 0.2, 0, 0.006);
    [-0.55, 0, 0.55].forEach((z, i) => { b.box("ink", 0.6, 0.02, 0.34, 0.24, y + 0.42, z, 0.006); b.box(i === 1 ? "led" : "blue", 0.52, 0.03, 0.06, 0.25, y + 0.425, z, 0.008); b.box("ink", 0.02, 0.2, 0.34, 0.552, y + 0.2, z, 0.006); });
    b.text("Classify", 0.17, -0.31, y + 0.423, 0, "up", { align: "center", max: 0.46 });
  } },
  a0: { at: [0.9, 0.1, -2.5], step: 3, w: 1.4, d: 1.15, tag: [0, 0.38, 0], make: agentCard("Research") }, a1: { at: [0.9, 0.1, 0.1], step: 3, w: 1.4, d: 1.15, tag: [0, 0.38, 0], make: agentCard("Data") }, a2: { at: [0.9, 0.1, 2.7], step: 3, w: 1.4, d: 1.15, tag: [0, 0.38, 0], make: agentCard("Code") },
  t0: { at: [3.1, 0.1, -2.5], step: 4, w: 1.15, d: 0.9, tag: [0, 1.0, 0], make: (b) => { b.at(-0.14, 0, -0.24, () => sheet(b, "report", 0.92)); b.at(0.12, 0, 0.12, () => sheet(b, "form", 0.92)); } },
  t1: { at: [3.1, 0.1, 0.1], step: 4, w: 1.2, d: 1.2, tag: [0, 0.98, 0], make: (b) => { storage(b, 0.42, 3, { name: "SQL", logo: "mysql" }); } },
  t2: { at: [3.1, 0.1, 2.7], step: 4, w: 1.25, d: 0.9, tag: [0, 1.0, -0.25], make: (b) => consoleBox(b, "terminal", 1.15, "Sandbox") },
  s5: { at: [5.3, 0.1, 0.1], step: 5, w: 1.45, d: 1.7, tag: [0, 0.62, 0], make: (b) => {
    const y = base(b, 1.45, 1.7, { h: 0.14 }); b.plate("titan", 1.25, 1.5, 0.12, 0.08, 0, y + 0.06, 0); b.plate("ceramic", 1.0, 1.2, 0.14, 0.08, 0, y + 0.19, 0); b.plate("blue", 0.72, 0.82, 0.14, 0.07, 0, y + 0.33, 0); b.text("Merge", 0.18, 0, y + 0.403, 0, "up", { m: "printw", align: "center" });
    for (const z of [-0.45, 0, 0.45]) b.box("copper", 0.16, 0.05, 0.12, -0.6, y + 0.14, z, 0.01);
  } },
  s6: { at: [7.4, 0.1, -0.1], step: 6, w: 1.6, d: 0.9, tag: [0, 1.5, 0], make: (b) => { monitor(b, "answer", 1.75); } },
};
const edges: [string, string, number, number | null][] = [["s0", "s1", 1, null], ["s1", "s2", 2, null], ...[0, 1, 2].flatMap((i): [string, string, number, number][] => [["s2", `a${i}`, 3, i], [`a${i}`, `t${i}`, 4, i], [`t${i}`, "s5", 5, i]]), ["s5", "s6", 6, null]];
function path(a: string, b: string): V3[] {
  const p = stations[a], q = stations[b], y = 0.15, x1 = p.at[0] + p.w / 2 + 0.02, x2 = q.at[0] - q.w / 2 - 0.02;
  // Fan-out and fan-in keep their own lane at the shared end.
  const z1 = a === "s2" ? (q.at[2] - 0.1) * 0.26 + 0.1 : p.at[2], z2 = b === "s5" ? (p.at[2] - 0.1) * 0.21 + 0.1 : q.at[2], m = (x1 + x2) / 2;
  return Math.abs(z1 - z2) < 0.02 ? [[x1, y, z1], [x2, y, z2]] : [[x1, y, z1], [m, y, z1], [m, y, z2], [x2, y, z2]];
}
const carrier = (b: Builder) => {
  b.shade(L, 7.6, 0, 0, 0, 0.5); b.plate("alu", L, 7.6, 0.09, 0.22, 0, 0.05, 0);
  for (const x of [-1, -0.33, 0.33, 1]) for (const z of [-1, 1]) screw(b, x * (L / 2 - 0.25), 0.095, z * 3.55, 0.06);
  for (const s of Object.values(stations)) b.plate("titan", s.w + 0.16, s.d + 0.16, 0.012, 0.09, s.at[0], 0.097, s.at[2]);
  [["Input", -7.1], ["Plan", -4.3], ["Route", -1.7], ["Agents", 0.9], ["Tools", 3.1], ["Merge", 5.3], ["Output", 7.4]].forEach(([t, x]) => b.text(t as string, 0.2, x as number, 0.099, 3.5, "up", { align: "center" }));
};

export const agentsView = ({ narrow, focus }: Props): Camera => {
  const s = focus ? stations[focus] : undefined;
  if (narrow) { const [x, , z] = s?.at ?? [0, 0, 0]; return { az: 0.3, pol: 0.98, w: 5.2, h: 4.8, look: [x, 0.5, z], floor: 0, reach: 9, sweep: 0.12 }; }
  return { az: 0.14, pol: 0.74, w: 18.6, h: 9.2, look: [0.1, 0, 0.3], sweep: 0.12, floor: 0, reach: 9, drift: 0.05 };
};
export function Agents({ step = 0, route = [0, 1], focus }: Props) {
  const used = (id: string) => !/^[at]/.test(id) || route.includes(Number(id[1]));
  return (
    <group>
      <Model id="agents-carrier" make={carrier} />
      {Object.entries(stations).map(([id, s], i) => (
        <Rise key={id} i={i * 0.5}>
          <Part id={id} at={s.at} w={s.w} d={s.d} lift={0.12} on={id === focus || (s.step === step && id !== "mem" && used(id))} dim={step >= 3 && !used(id)}><Model id={`agents-${id}`} make={s.make} /><Anchor id={id} at={s.tag} lead={id[0] === "a" ? 1.4 : undefined} /></Part>
        </Rise>
      ))}
      {edges.map(([a, b, at, lane]) => { const live = step >= at && (lane === null || route.includes(lane)); return <Cable key={a + b} pts={path(a, b)} r={live ? 0.055 : 0.032} live={live} fillet={0.22} />; })}
      <Cable pts={[[-4.5, 0.15, -1.9], [-4.5, 0.15, -1.0]]} r={0.05} live={step >= 1} /><Cable pts={[[-4.1, 0.15, -1.0], [-4.1, 0.15, -1.9]]} r={0.05} live={step >= 1} />
    </group>
  );
}
