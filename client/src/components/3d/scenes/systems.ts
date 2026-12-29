import type { Builder } from "../build";
import { defineBoard } from "../boards";
import { accelerator, base, chip } from "../parts";

/** Larger components that appear in several diagrams. */

/** Travelling crane that sets a release down on the server: deployment. */
export const gantry = (b: Builder) => {
  for (const x of [-1, 1]) { b.shade(0.2, 1.5, x * 1.05, 0, 0, 0.12); b.box("titan", 0.14, 0.08, 1.6, x * 1.05, 0.04, 0, 0.02); for (const z of [-1, 1]) b.at(x * 1.05, 0.06, z * 0.62, () => b.box("alu", 0.1, 2.3, 0.1, 0, 1.13, 0, 0.02), 0, -z * 0.13); }
  for (const z of [-1, 1]) b.box("alu", 2.36, 0.16, 0.1, 0, 2.34, z * 0.3, 0.02);
  for (const x of [-1, 1]) b.box("alu", 0.12, 0.13, 0.78, x * 1.05, 2.26, 0, 0.02);
  b.box("blue", 0.62, 0.2, 0.86, 0.1, 2.5, 0, 0.03); b.text("Dokploy", 0.15, 0.1, 2.5, 0.433, "front", { m: "printw", align: "center" });
  for (const x of [-0.18, 0.38]) for (const z of [-0.16, 0.16]) b.cyl("steel", 0.01, 0.72, x, 2.06, z, "y", 0.01, 8);
  b.box("titan", 0.8, 0.06, 0.44, 0.1, 1.68, 0, 0.012);
};

const graph = defineBoard("graph", { w: 1.7, d: 1.3, routes: [{ pts: [[-0.6, 0], [0, 0], [0, -0.38], [0.6, -0.38]], n: 3 }, { pts: [[-0.6, 0], [0, 0], [0, 0.38], [0.6, 0.38]], n: 3 }, { pts: [[0, 0], [0.6, 0]], n: 3 }] });
const llm = defineBoard("llm", { w: 3, d: 2.4, routes: [-0.6, 0, 0.6].flatMap((z) => [{ pts: [[-1.45, z], [-0.7, z]] as [number, number][], n: 6 }, { pts: [[0.7, z], [1.45, z]] as [number, number][], n: 6 }]), marks: [[0, 0, 1.7, 1.7]] });

/** Four glass layers of a small neural network, joined by copper weights. */
export const wafers = (b: Builder) => {
  const n = [4, 6, 6, 3], X = [-0.6, -0.2, 0.2, 0.6];
  b.at(0, 0, 0, () => { b.shade(1.7, 0.8); b.plate("alu", 1.7, 0.8, 0.1, 0.08, 0, 0.05, 0); });
  n.forEach((k, i) => { b.box("glass", 0.03, 1.15, 0.72, X[i], 0.68, 0, 0.01); b.box("titan", 0.07, 0.05, 0.76, X[i], 0.12, 0, 0.01); for (let j = 0; j < k; j++) for (const z of [-0.18, 0.18]) b.cyl(j % 2 ? "led" : "gold", 0.034, 0.05, X[i], 0.68 + (j - (k - 1) / 2) * 0.17, z, "x", 0.034, 16); });
  for (let i = 0; i < 3; i++) for (let a = 0; a < n[i]; a++) for (let c = 0; c < n[i + 1]; c++) if ((a + c + i) % 2) b.pipe("copper", [[X[i], 0.68 + (a - (n[i] - 1) / 2) * 0.17, 0.18], [X[i + 1], 0.68 + (c - (n[i + 1] - 1) / 2) * 0.17, 0.18]], 0.0045, 0);
};

/** Document store: a tray of upright records, the front one marked. */
export const documents = (b: Builder) => {
      const top = base(b, 1.4, 1.4, { name: "MongoDB", h: 0.16 }); b.plate("titan", 1.2, 1.2, 0.07, 0.06, 0, top + 0.035, 0);
      for (let i = 0; i < 7; i++) { const z = -0.45 + i * 0.15, h = 0.6 + ((i * 5) % 3) * 0.08; b.at(0, top + 0.07, z, () => { b.slab(i === 6 ? "blue" : i % 2 ? "ceramic" : "alu", 1, h, 0.05, 0.04, 0, h / 2, 0); if (i === 6) b.logo("mongodb", 0.32, 0, h / 2, 0.028, "front", "printw"); else b.box("led", 0.18, 0.018, 0.052, -0.34 + i * 0.11, h - 0.05, 0, 0.003); }, 0, -0.12); }
};
/** Agent state as a routed graph. */
export const graphBoard = (b: Builder) => { const y = base(b, 1.8, 1.4, { name: "LangGraph" }); b.face(graph, 1.7, 1.3, 0, y + 0.003, 0, "up"); chip(b, 0.36, { y: y + 0.003, m: "blue", logo: "langgraph" , pins: false }); ([[-0.62, 0], [0.62, -0.38], [0.62, 0], [0.62, 0.38]] as const).forEach(([x, z]) => b.at(x, 0, z, () => chip(b, 0.26, { y: y + 0.003, pins: false }))); };
/** Language model on its carrier board, with memory on both sides. */
export const modelBoard = (b: Builder) => { const y = base(b, 3.1, 2.5, { name: "LLM processing" }); b.plate("mask", 3, 2.4, 0.03, 0.05, 0, y + 0.015, 0); b.face(llm, 2.98, 2.38, 0, y + 0.0315, 0, "up"); chip(b, 1.3, { logo: "anthropic", name: "LLM API", y: y + 0.032 }); for (const x of [-1, 1]) for (let i = 0; i < 4; i++) b.on(i === 1 ? "blue" : "ink", 0.34, 0.12, 0.42, x * 1.08, y + 0.032, -0.78 + i * 0.52, 0.02); };
/** Build press: takes source in, gives images out. */
export const builder = (b: Builder) => { const y = base(b, 0.95, 0.95, { name: "CI / CD" }); b.cyl("titan", 0.34, 0.3, 0, y + 0.15, 0); b.cyl("steel", 0.28, 0.08, 0, y + 0.34, 0); b.ring("led", 0.31, 0.012, 0, y + 0.31, 0); b.text("Build", 0.13, 0, y + 0.383, 0, "up", { align: "center" }); };
export const agentCard = (name: string, logo?: string) => (b: Builder) => accelerator(b, 1.3, 1, { name, logo });
