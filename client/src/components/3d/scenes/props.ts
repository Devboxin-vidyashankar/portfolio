import * as THREE from "three";
import type { Builder } from "../build";
import { brandPath } from "@/components/common/TechIcon";
import type { Mat } from "../materials";
import { base, consoleBox, screw, sheet, unit } from "../parts";

/** Objects from the world each project belongs to. All drawn in the same studio materials as the hardware. */
type B = Builder;
const shape = (d: (s: THREE.Shape) => void) => () => { const s = new THREE.Shape(); d(s); return [s]; };

/** Rack-less service module on the floor. */
export const service = (name: string, logo?: string, kind: "compute" | "network" | "gateway" = "compute", w = 1.5) => (b: B) => { b.shade(w, 1, 0, 0, 0, 0.2); b.at(0, 0.03, 0, () => unit(b, kind, w, 0.48, 1, { name, logo })); };

/** Office computer with its own small display. */
export const tower = (b: B) => {
  b.shade(0.75, 1.3); b.box("titan", 0.72, 1.35, 1.25, 0, 0.7, 0, 0.05); b.box("ink", 0.62, 1.22, 0.02, 0, 0.7, 0.625, 0.03);
  for (let i = 0; i < 9; i++) b.box("titan", 0.5, 0.02, 0.012, 0, 0.18 + i * 0.05, 0.638, 0.004);
  b.box("alu", 0.5, 0.1, 0.012, 0, 1.16, 0.638, 0.01); b.box("led", 0.2, 0.014, 0.012, -0.12, 1.02, 0.638, 0.003); b.cyl("alu", 0.045, 0.02, 0.2, 1.02, 0.64, "z"); b.text("Accounts", 0.11, 0, 0.8, 0.637, "front", { m: "printw", align: "center" });
};
/** One-way coupling: a flange with an arrow, so data only leaves the accounting machine. */
export const valve = (b: B) => {
  const y = base(b, 1.25, 0.8, { name: "Read only" }); b.cyl("steel", 0.17, 1.1, 0, y + 0.27, 0, "x"); b.cyl("blue", 0.25, 0.42, 0, y + 0.27, 0, "x");
  for (const x of [-0.42, 0.42]) { b.cyl("alu", 0.29, 0.08, x, y + 0.27, 0, "x"); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; b.cyl("steel", 0.026, 0.12, x, y + 0.27 + Math.cos(a) * 0.23, Math.sin(a) * 0.23, "x", 0.026, 6); } }
  b.extrude("printw", "arrow", shape((s) => { s.moveTo(-0.13, 0.03); s.lineTo(0.02, 0.03); s.lineTo(0.02, 0.09); s.lineTo(0.14, 0); s.lineTo(0.02, -0.09); s.lineTo(0.02, -0.03); s.lineTo(-0.13, -0.03); }), 0.012, 0, 0, y + 0.27, 0.247);
};
/** Bound account book lying flat. */
export const book = (b: B, w: number, h: number, d: number, m: Mat, title: string) => {
  for (const y of [0.012, h - 0.012]) b.box(m, w, 0.024, d, 0, y, 0, 0.008);
  b.box(m, w - 0.02, h, 0.03, 0, h / 2, d / 2 - 0.015, 0.012); b.box("paper", w - 0.06, h - 0.045, d - 0.08, 0, h / 2, -0.02, 0.004);
  b.text(title, Math.min(0.13, h * 0.6), -w / 2 + 0.12, h / 2, d / 2 + 0.002, "front", { m: m === "ceramic" ? "print" : "printw" }); b.box("gold", 0.02, h * 0.9, 0.004, w / 2 - 0.18, h / 2, d / 2 + 0.001, 0);
};
/** Cardboard parcel, taped and labelled. */
export const parcel = (b: B, w: number, h: number, d: number, label = "Order") => { b.shade(w, d, 0, 0, 0, 0.14); b.on("#b99368", w, h, d, 0, 0, 0, 0.012); b.on("#d8bf95", 0.11, h + 0.006, d + 0.006, 0, 0, 0, 0.004); b.box("paper", w * 0.34, h * 0.42, 0.004, -w * 0.29, h * 0.45, d / 2 + 0.002, 0); b.text(label, 0.075, -w * 0.29, h * 0.52, d / 2 + 0.006, "front", { align: "center", max: w * 0.3 }); for (let i = 0; i < 9; i++) b.box("ink", 0.008 + (i % 3) * 0.004, h * 0.12, 0.002, -w * 0.29 + (i - 4) * 0.022, h * 0.34, d / 2 + 0.006, 0); };
/** Leather wallet with cards. */
export const wallet = (b: B) => { b.shade(1.1, 0.35); b.at(0, 0.02, 0, () => { ["blue", "alu"].forEach((m, i) => { b.slab(m as Mat, 0.86, 0.55, 0.02, 0.06, 0.03, 0.58 + (1 - i) * 0.12, -0.03 + i * 0.05); b.box("gold", 0.1, 0.075, 0.004, -0.26, 0.72 + (1 - i) * 0.12, -0.018 + i * 0.05, 0.01); }); b.slab("#3a2a22", 1.12, 0.72, 0.1, 0.09, 0, 0.36, -0.1); b.slab("#4a352a", 1.12, 0.66, 0.1, 0.09, 0, 0.33, 0.07); b.slab("#4a352a", 0.3, 0.2, 0.05, 0.08, 0.43, 0.36, 0.14); b.cyl("gold", 0.04, 0.03, 0.38, 0.36, 0.17, "z"); }, 0, -0.1); };
/** Stacks of coins. */
export const coins = (b: B, n = [5, 8, 3]) => { b.shade(1, 0.6); n.forEach((k, i) => { for (let j = 0; j < k; j++) { b.cyl("gold", 0.17, 0.045, (i - 1) * 0.37 + ((j * 7) % 3) * 0.008, 0.026 + j * 0.05, (i % 2) * 0.16, "y", 0.17, 48); } b.ring("gold", 0.12, 0.008, (i - 1) * 0.37, k * 0.05, (i % 2) * 0.16); }); };

/** Hatchback with wheels, glass and lamps, on a two-post lift. */
export const carLift = (b: B) => {
  b.shade(3.3, 2.1); b.plate("titan", 3.4, 2.2, 0.06, 0.08, 0, 0.03, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) screw(b, x * 1.55, 0.06, z * 0.95, 0.06);
  for (const z of [-1, 1]) { b.on("blue", 0.3, 2.35, 0.2, 0, 0.06, z * 1.0, 0.03); b.on("ink", 0.1, 2.0, 0.02, 0, 0.2, z * 0.892, 0.004); b.on("alu", 0.46, 0.05, 0.34, 0, 0.06, z * 1.0, 0.02); b.box("steel", 0.36, 0.26, 0.14, 0, 0.72, z * 0.86, 0.02); for (const x of [-1, 1]) { b.pipe("steel", [[0, 0.68, z * 0.84], [x * 0.75, 0.68, z * 0.42]], 0.045, 0); b.cyl("rubber", 0.09, 0.09, x * 0.75, 0.72, z * 0.42); } }
  b.at(0, 0.62, 0, () => {
    const W = 1.36;
    b.extrude("alu", "car", shape((s) => { s.moveTo(-1.5, 0.3); s.lineTo(-1.27, 0.24); s.absarc(-0.93, 0.24, 0.3, Math.PI, 0, true); s.lineTo(0.62, 0.24); s.absarc(0.94, 0.24, 0.3, Math.PI, 0, true); s.lineTo(1.5, 0.28); s.quadraticCurveTo(1.58, 0.5, 1.48, 0.64); s.quadraticCurveTo(1.2, 0.76, 0.8, 0.8); s.lineTo(-1.38, 0.84); s.quadraticCurveTo(-1.56, 0.7, -1.5, 0.3); }), W, 0.05, 0, 0, -W / 2);
    b.extrude("ink", "cabin", shape((s) => { s.moveTo(-1.34, 0.8); s.lineTo(0.86, 0.78); s.quadraticCurveTo(0.42, 1.2, 0.12, 1.25); s.quadraticCurveTo(-0.6, 1.33, -1.04, 1.22); s.quadraticCurveTo(-1.28, 1.05, -1.34, 0.8); }), W - 0.14, 0.05, 0, 0, -W / 2 + 0.07);
    b.extrude("alu", "roof", shape((s) => { s.moveTo(-1.02, 1.215); s.quadraticCurveTo(-0.6, 1.325, 0.1, 1.25); s.lineTo(0.06, 1.3); s.quadraticCurveTo(-0.6, 1.375, -1.0, 1.265); }), W - 0.16, 0.012, 0, 0, -W / 2 + 0.08);
    for (const z of [-1, 1]) {
      for (const x of [-0.32, 0.24]) b.at(x, 1.0, z * (W / 2 - 0.066), () => b.box("alu", 0.045, 0.46, 0.012, 0, 0, 0, 0.004), 0, 0, x > 0 ? 0.0 : 0.05);
      for (const x of [-0.93, 0.94]) { b.cyl("rubber", 0.265, 0.2, x, 0.2, z * 0.6, "z", 0.265, 56); b.cyl("steel", 0.185, 0.03, x, 0.2, z * 0.7, "z", 0.185, 48); b.cyl("ink", 0.155, 0.012, x, 0.2, z * 0.716, "z", 0.155, 40); for (let i = 0; i < 5; i++) b.at(x, 0.2, z * 0.722, () => b.box("alu", 0.045, 0.16, 0.016, 0, 0.08, 0, 0.005), 0, 0, (i / 5) * Math.PI * 2); b.cyl("alu", 0.04, 0.03, x, 0.2, z * 0.724, "z", 0.04, 20); }
      b.box("ink", 0.006, 0.42, 0.006, 0.45, 0.54, z * (W / 2 + 0.001), 0); b.box("ink", 0.006, 0.44, 0.006, -0.36, 0.55, z * (W / 2 + 0.001), 0); for (const x of [-0.2, 0.62 - 0.28]) b.box("steel", 0.14, 0.024, 0.02, x, 0.7, z * (W / 2 + 0.004), 0.008);
      b.box("ledw", 0.02, 0.07, 0.28, 1.5, 0.57, z * 0.44, 0.01); b.box("#c2413f", 0.02, 0.08, 0.24, -1.5, 0.66, z * 0.46, 0.01); b.box("alu", 0.09, 0.09, 0.14, 0.66, 0.86, z * 0.74, 0.03);
    }
    b.box("ink", 0.02, 0.13, 0.9, 1.525, 0.4, 0, 0.01);
  });
};
/** Shelving with open bins of parts. */
export const shelf = (b: B, cols = 4, rows = 3) => {
  const w = cols * 0.4 + 0.1, h = rows * 0.48 + 0.12; b.shade(w, 0.5);
  for (const x of [-1, 1]) for (const z of [-0.2, 0.2]) b.on("titan", 0.05, h, 0.05, x * w / 2, 0, z, 0.008);
  for (let r = 0; r < rows; r++) { const y = 0.1 + r * 0.48; b.on("alu", w, 0.035, 0.48, 0, y, 0, 0.008); for (let c = 0; c < cols; c++) { const x = (c - (cols - 1) / 2) * 0.4, m: Mat = (r + c) % 3 ? "ceramic" : "blue"; b.on(m, 0.35, 0.03, 0.42, x, y + 0.036, 0); b.on(m, 0.35, 0.17, 0.02, x, y + 0.036, 0.2); b.on(m, 0.35, 0.27, 0.02, x, y + 0.036, -0.2); for (const q of [-1, 1]) b.on(m, 0.02, 0.22, 0.4, x + q * 0.165, y + 0.036, 0); b.box("paper", 0.2, 0.06, 0.004, x, y + 0.12, 0.212, 0); for (let i = 0; i < 5; i++) if ((r * 3 + c * 5 + i) % 4) b.cyl(i % 2 ? "steel" : "copper", 0.05, 0.05, x - 0.1 + (i % 3) * 0.1, y + 0.17, -0.1 + (i > 2 ? 0.14 : 0), i % 2 ? "y" : "x", 0.05, i % 2 ? 6 : 20); } }
};
/** Clipboard on a stand. */
export const clipboard = (b: B, screen: string) => { b.shade(0.9, 0.3); b.at(0, 0.02, 0, () => { b.slab("titan", 0.92, 1.22, 0.035, 0.06, 0, 0.61, 0); b.box("paper", 0.8, 1.04, 0.012, 0, 0.55, 0.024, 0.003); b.face(`screen:${screen}`, 0.79, 1.03, 0, 0.55, 0.0315); b.box("steel", 0.34, 0.1, 0.05, 0, 1.13, 0.03, 0.02); }, 0, -0.26); b.at(0, 0, -0.42, () => b.box("alu", 0.3, 0.95, 0.02, 0, 0.45, 0, 0.008), 0, 0.2); };
/** Document printer with a page coming out. */
export const printer = (b: B, screen: string, name: string) => { b.shade(1.4, 1.05); b.plate("ceramic", 1.4, 1.05, 0.5, 0.12, 0, 0.27, 0); b.box("ink", 1.05, 0.05, 0.3, 0, 0.53, -0.18, 0.012); b.box("ink", 1.05, 0.1, 0.02, 0, 0.24, 0.525, 0.006); b.at(0, 0.53, -0.22, () => { b.box("paper", 0.72, 0.96, 0.012, 0, 0.42, 0, 0.003); b.face(`screen:${screen}`, 0.71, 0.95, 0, 0.42, 0.0075); }, 0, -0.2); b.text(name, 0.14, -0.58, 0.41, 0.527); b.box("ledg", 0.06, 0.03, 0.01, 0.56, 0.41, 0.527, 0.004); };

/** Web press: paper threads over the rollers and comes out as a printed page. */
export const press = (b: B) => {
  b.shade(3.2, 1.5); b.plate("titan", 3.3, 1.6, 0.1, 0.08, 0, 0.05, 0);
  for (const z of [-0.68, 0.68]) b.slab("alu", 2.5, 1.55, 0.09, 0.16, -0.2, 0.9, z, [{ w: 0.86, d: 0.95, r: 0.16, x: -0.72, z: -0.02 }, { w: 1.16, d: 1.02, r: 0.16, x: 0.48, z: -0.02 }]);
  const roll: [number, number, number, Mat][] = [[-1.05, 0.95, 0.4, "paper"], [-0.3, 1.18, 0.2, "steel"], [-0.3, 0.72, 0.25, "ink"], [0.32, 1.18, 0.2, "steel"], [0.32, 0.72, 0.25, "blue"]];
  for (const [x, y, r, m] of roll) { b.cyl(m, r, 1.24, x, y, 0, "z", r, 64); b.cyl("steel", 0.06, 1.62, x, y, 0, "z"); b.cyl("titan", 0.12, 0.05, x, y, 0.66, "z"); if (x > -1) b.box("titan", 0.1, 1.02, 0.05, x, 0.92, 0.68, 0.01); }
  const web = shape((s) => { const p: [number, number][] = [[-1.05, 1.35], [-0.55, 1.4], [-0.1, 1.395], [0.45, 1.39], [0.78, 1.2], [1.0, 0.72], [1.3, 0.5], [1.75, 0.44]]; s.moveTo(...p[0]); s.splineThru(p.slice(1).map((q) => new THREE.Vector2(...q))); s.lineTo(1.75, 0.43); s.splineThru(p.slice(0, -1).reverse().map(([x, y]) => new THREE.Vector2(x, y - 0.01))); });
  b.extrude("paper", "web", web, 1.12, 0, 0, 0, -0.56);
  b.on("alu", 0.95, 0.2, 1.3, 1.6, 0.1, 0, 0.04); for (let i = 0; i < 5; i++) b.on("paper", 0.74, 0.022, 1.0, 1.6 + (i % 2) * 0.01, 0.3 + i * 0.024, 0, 0.002);
  b.at(1.6, 0.4235, 0, () => b.face("screen:news", 1.0, 0.62, 0, 0, 0, "up"), Math.PI / 2);
  b.text("Publish", 0.17, -1.28, 0.27, 0.727); b.box("ledg", 0.05, 0.05, 0.02, 0.85, 0.27, 0.727, 0.01); b.box("led", 0.05, 0.05, 0.02, 0.73, 0.27, 0.727, 0.01);
};

/** Filing cabinet with one drawer open. */
export const cabinet = (b: B) => { b.shade(1.05, 1); b.box("alu", 1.05, 1.75, 0.95, 0, 0.9, 0, 0.03); ["Admissions", "Batches", "Fees"].forEach((t, i) => { const y = 1.45 - i * 0.56, o = i === 0 ? 0.42 : 0.02; b.box("ceramic", 0.95, 0.5, 0.04, 0, y, 0.48 + o, 0.02); b.box("steel", 0.3, 0.03, 0.04, 0, y + 0.02, 0.52 + o, 0.012); b.text(t, 0.1, 0, y + 0.13, 0.502 + o, "front", { align: "center" }); if (!i) { for (const x of [-0.45, 0.45]) b.box("titan", 0.02, 0.3, 0.44, x, y - 0.06, 0.28, 0.004); b.box("titan", 0.9, 0.02, 0.44, 0, y - 0.2, 0.28, 0.004); for (let k = 0; k < 7; k++) { b.box(k % 3 ? "paper" : "blue", 0.82, 0.42, 0.012, 0, y + 0.03, 0.12 + k * 0.05, 0.003); b.box("copper", 0.14, 0.05, 0.012, -0.3 + k * 0.1, y + 0.25, 0.12 + k * 0.05, 0.003); } } }); };
/** Conveyor with a clearance gate over it. */
export const belt = (b: B, l: number, w = 0.95) => { b.shade(l, w); for (const z of [-1, 1]) b.box("alu", l, 0.16, 0.06, 0, 0.3, z * w / 2, 0.02); for (const x of [-1, -0.33, 0.33, 1]) for (const z of [-1, 1]) b.on("titan", 0.08, 0.26, 0.08, x * (l / 2 - 0.15), 0, z * w / 2, 0.01); b.box("rubber", l - 0.06, 0.04, w - 0.08, 0, 0.35, 0, 0.012); for (const x of [-1, 1]) b.cyl("steel", 0.09, w - 0.02, x * (l / 2 - 0.02), 0.29, 0, "z"); for (let i = 0; i < l / 0.2; i++) b.box("ink", 0.012, 0.004, w - 0.1, -l / 2 + 0.1 + i * 0.2, 0.372, 0, 0); };
export const gate = (name: string, ok: Mat = "ledg") => (b: B) => { for (const z of [-1, 1]) b.on("titan", 0.2, 1.02, 0.1, 0, 0, z * 0.6, 0.02); b.box("ceramic", 0.42, 0.44, 1.42, 0, 1.2, 0, 0.06); b.box("ink", 0.012, 0.3, 1.2, 0.212, 1.2, 0, 0.01); b.text(name, 0.17, 0, 1.2, 0.713, "front", { align: "center", max: 0.38 }); b.box(ok, 0.2, 0.022, 0.012, 0, 1.055, 0.712, 0.004); b.box(ok, 0.02, 0.02, 1.0, 0, 0.975, 0, 0.004); };
export const card = (b: B, screen: string, w: number, x: number, y: number, z: number, h = w * 0.69) => { b.on("paper", w, 0.014, h, x, y, z, 0.003); b.face(`screen:${screen}`, w * 0.985, h * 0.98, x, y + 0.0155, z, "up"); };
/** Service bell. */
export const bell = (b: B) => { const y = base(b, 0.95, 0.95, { name: "Notices" }); b.cyl("titan", 0.36, 0.06, 0, y + 0.03, 0); b.add("copper", new THREE.LatheGeometry([[0.0, 0.4], [0.1, 0.39], [0.2, 0.33], [0.27, 0.22], [0.31, 0.08], [0.33, 0]].map(([r, h]) => new THREE.Vector2(r, h)).reverse(), 64), 0, y + 0.09, 0); b.cyl("steel", 0.045, 0.09, 0, y + 0.52, 0); };

/** Turf with a prepared strip, wickets, bat and ball. */
export const pitch = (b: B) => {
  b.shade(4.6, 2.7, 0, 0, 0, 0.35); b.plate("alu", 4.6, 2.7, 0.12, 0.5, 0, 0.06, 0); for (let i = 0; i < 8; i++) b.box(i % 2 ? "#3f7f56" : "#4c9064", 0.53, 0.05, 2.5 - (i === 0 || i === 7 ? 0.35 : 0), (i - 3.5) * 0.53, 0.135, 0, 0.004);
  b.box("#c9ad7c", 3.5, 0.012, 0.72, 0, 0.165, 0, 0.004);
  for (const x of [-1, 1]) { for (const q of [0, 0.22]) b.box("ceramic", 0.02, 0.004, 0.84, x * (1.42 - q), 0.173, 0, 0); for (const z of [-0.11, 0, 0.11]) { b.cyl("#d9b98a", 0.022, 0.66, x * 1.5, 0.5, z); b.cyl("steel", 0.024, 0.08, x * 1.5, 0.25, z); } for (const z of [-0.055, 0.055]) b.cyl("#e6cda0", 0.012, 0.1, x * 1.5, 0.836, z, "z"); }
  b.at(0.5, 0.2, 0.75, () => { b.box("#d8b483", 1.05, 0.05, 0.25, 0, 0.03, 0, 0.022); b.box("#c9a26f", 0.9, 0.05, 0.08, 0.02, 0.07, 0, 0.02); b.cyl("rubber", 0.035, 0.55, -0.76, 0.04, 0, "x"); b.text("VY", 0.13, 0.28, 0.098, 0, "up", { align: "center" }); }, 0.28);
  b.ball("#a82b2b", 0.11, -0.45, 0.28, 0.28); b.at(-0.45, 0.28, 0.28, () => { for (const o of [-0.012, 0.012]) b.ring("ceramic", 0.11, 0.004, 0, o, 0); }, 0, 0.5, 0.4);
};
/** Bank of rule switches. */
export const ruleDesk = (b: B) => { b.shade(1.9, 1.15); b.plate("alu", 1.9, 1.15, 0.2, 0.09, 0, 0.12, 0); b.at(0, 0.22, 0, () => { b.plate("ink", 1.72, 0.98, 0.02, 0.05, 0, 0.01, 0); ["Missing field", "Score below", "Category"].forEach((t, r) => { const z = -0.3 + r * 0.3; b.text(t, 0.12, -0.78, 0.022, z, "up", { m: "printw" }); for (let i = 0; i < 2; i++) { const x = 0.26 + i * 0.36, on = (r + i) % 2 === 0; b.plate(on ? "blue" : "titan", 0.28, 0.14, 0.03, 0.069, x, 0.032, z); b.cyl("ceramic", 0.055, 0.05, x + (on ? 0.065 : -0.065), 0.06, z); } b.box(r === 1 ? "led" : "ledg", 0.05, 0.02, 0.05, 0.86 - 0.06, 0.03, z, 0.01); }); }); b.text("Rule Master", 0.13, 0, 0.12, 0.577, "front", { align: "center" }); };

/** Relief map with streets, blocks and location pins. */
export const terrain = (b: B) => {
  b.shade(3.6, 2.5, 0, 0, 0, 0.3); b.plate("alu", 3.6, 2.5, 0.14, 0.14, 0, 0.07, 0); b.plate("ceramic", 3.42, 2.32, 0.04, 0.08, 0, 0.16, 0);
  b.pipe("blue", [[-1.68, 0.17, -0.5], [-0.7, 0.17, -0.7], [0.1, 0.17, -0.25], [0.9, 0.17, -0.2], [1.68, 0.17, 0.35]], 0.05, 0.4);
  const h = [0.18, 0.34, 0.24, 0.5, 0.2, 0.42, 0.28]; let n = 0; for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const x = -1.5 + i * 0.375, z = -0.97 + j * 0.39, river = Math.abs(z - (-0.5 + (x + 1.68) * 0.2)) < 0.27; n++; if (river || (i * 7 + j * 5) % 6 === 0) { if (!river) { b.cyl("#4c9064", 0.09, 0.1, x, 0.27, z, "y", 0.02, 14); b.cyl("#4c9064", 0.07, 0.1, x + 0.12, 0.25, z + 0.08, "y", 0.02, 14); } continue; } b.on(n % 4 ? "alu" : "titan", 0.22, h[(i * 3 + j) % 7], 0.22, x, 0.18, z, 0.012); }
};
export const pin = (m: Mat, h = 0.8) => (b: B) => { b.cyl("steel", 0.014, h, 0, h / 2, 0); b.ball(m, 0.14, 0, h + 0.06, 0); b.cyl(m, 0.02, 0.2, 0, h - 0.09, 0, "y", 0.115); b.cyl("ceramic", 0.06, 0.02, 0, h + 0.06, 0.135, "z"); };
/** Roadside hoarding. */
export const hoarding = (b: B) => { b.shade(1.6, 0.3); for (const x of [-0.55, 0.55]) { b.on("steel", 0.07, 1.7, 0.07, x, 0, -0.06, 0.01); b.on("titan", 0.26, 0.05, 0.3, x, 0, -0.06, 0.02); } b.slab("titan", 1.7, 0.92, 0.07, 0.03, 0, 1.22, 0); b.slab("ceramic", 1.6, 0.82, 0.01, 0.02, 0, 1.22, 0.038); b.box("blue", 0.5, 0.82, 0.006, -0.55, 1.22, 0.045, 0); b.text("Your banner", 0.17, 0.27, 1.32, 0.046, "front", { align: "center" }); b.text("here", 0.17, 0.27, 1.13, 0.046, "front", { align: "center" }); for (const x of [-0.5, 0, 0.5]) { b.pipe("steel", [[x, 1.68, 0], [x, 1.82, 0], [x, 1.82, 0.26]], 0.012, 0.04); b.box("ledw", 0.14, 0.02, 0.06, x, 1.81, 0.26, 0.008); } };
/** Dealer's shop front. */
export const shopfront = (b: B, name: string, m: Mat, w = 1.15) => { b.shade(w, 0.85); b.on("ceramic", w, 1.1, 0.8, 0, 0, -0.03, 0.02); b.box("ink", w * 0.52, 0.52, 0.02, -w * 0.18, 0.42, 0.375, 0.01); b.box("glass", w * 0.5, 0.5, 0.012, -w * 0.18, 0.42, 0.392, 0.004); b.box("titan", w * 0.24, 0.7, 0.03, w * 0.29, 0.36, 0.38, 0.01); b.cyl("steel", 0.012, 0.16, w * 0.21, 0.38, 0.41); b.on("alu", w + 0.1, 0.06, 0.95, 0, 1.1, 0, 0.012); const n = 7; for (let i = 0; i < n; i++) b.at((i - (n - 1) / 2) * (w / n), 0.86, 0.38, () => b.box(i % 2 ? "ceramic" : m, w / n - 0.004, 0.02, 0.32, 0, 0, 0.15, 0.004), 0, 0.42); b.slab(m, w * 0.86, 0.18, 0.03, 0.03, 0, 1.0, 0.385); b.text(name, 0.12, 0, 1.0, 0.403, "front", { m: "printw", align: "center" }); };

/** Glass bottle with metal collar on a stone plinth. */
export const bottle = (b: B) => {
  b.shade(1.7, 1.7); b.cyl("ceramic", 0.85, 0.22, 0, 0.11, 0, "y", 0.85, 96); b.cyl("copper", 0.62, 0.05, 0, 0.245, 0, "y", 0.62, 96); b.ring("ledw", 0.72, 0.01, 0, 0.222, 0);
  b.at(0, 0.27, 0, () => { b.box("glass", 0.8, 0.98, 0.42, 0, 0.49, 0, 0.09); b.box("#e3a98f", 0.68, 0.66, 0.3, 0, 0.4, 0, 0.06); b.cyl("steel", 0.01, 0.7, 0, 0.55, 0); b.cyl("gold", 0.17, 0.12, 0, 1.03, 0); b.cyl("gold", 0.13, 0.05, 0, 1.11, 0); b.box("ceramic", 0.34, 0.36, 0.34, 0, 1.32, 0, 0.04); b.text("HEYGLOW", 0.13, 0, 0.47, 0.213, "front", { align: "center" }); b.box("gold", 0.3, 0.008, 0.002, 0, 0.36, 0.212, 0); });
};
export const jar = (b: B, m: Mat, lid: Mat) => { b.shade(0.42, 0.42); b.cyl(m, 0.21, 0.24, 0, 0.13, 0, "y", 0.21, 56); b.cyl(lid, 0.22, 0.12, 0, 0.31, 0, "y", 0.215, 56); b.ring("gold", 0.212, 0.007, 0, 0.247, 0); };
export const tube = (b: B, m: Mat) => { b.shade(0.3, 0.2); b.cyl("ceramic", 0.11, 0.12, 0, 0.07, 0); b.box(m, 0.26, 0.5, 0.1, 0, 0.38, 0, 0.045); b.box(m, 0.28, 0.05, 0.02, 0, 0.645, 0, 0.005); };
export const heart = (b: B) => { const y = base(b, 0.95, 0.75, { name: "Wishlist" }); b.at(0, y + 0.1, -0.06, () => b.extrude("#d65a78", "heart", shape((s) => { s.moveTo(0, 0); s.bezierCurveTo(-0.2, 0.16, -0.4, 0.3, -0.4, 0.5); s.bezierCurveTo(-0.4, 0.76, -0.08, 0.8, 0, 0.58); s.bezierCurveTo(0.08, 0.8, 0.4, 0.76, 0.4, 0.5); s.bezierCurveTo(0.4, 0.3, 0.2, 0.16, 0, 0); }), 0.17, 0.045)); b.cyl("steel", 0.025, 0.16, 0, y + 0.08, 0.02); };
/** Wire trolley with products. */
export const cart = (b: B) => {
  b.shade(1.3, 0.75); const r = 0.016;
  for (const z of [-0.36, 0.36]) { b.pipe("steel", [[-0.55, 0.45, z], [0.52, 0.52, z], [0.62, 1.02, z], [-0.68, 1.02, z], [-0.55, 0.45, z]], r + 0.006, 0.03); for (let i = 0; i < 9; i++) { const t = i / 8; b.pipe("steel", [[-0.55 + t * 1.07, 0.45 + t * 0.07, z], [-0.68 + t * 1.3, 1.02, z]], 0.008, 0); } b.pipe("steel", [[-0.62, 0.72, z], [0.57, 0.75, z]], 0.008, 0); b.pipe("titan", [[-0.95, 1.18, z], [-0.72, 1.12, z], [-0.5, 0.2, z], [0.5, 0.2, z]], 0.022, 0.08); for (const x of [-0.45, 0.45]) { b.cyl("rubber", 0.08, 0.045, x, 0.085, z, "z"); b.cyl("steel", 0.035, 0.055, x, 0.085, z, "z"); } }
  for (let i = 0; i < 7; i++) { const z = (i - 3) * 0.12; b.pipe("steel", [[-0.68, 1.02, z], [-0.55, 0.45, z], [0.52, 0.52, z], [0.62, 1.02, z]], 0.008, 0.02); }
  b.cyl("blue", 0.032, 0.8, -0.95, 1.18, 0, "z");
  b.at(-0.2, 0.5, 0, () => { b.on("#b99368", 0.44, 0.42, 0.42, 0, 0, 0, 0.012); }, 0.2); b.at(0.27, 0.54, 0.1, () => jar(b, "#e3a98f", "ceramic")); b.at(0.2, 0.54, -0.18, () => tube(b, "blue"));
};
/** Four milestones with a parcel part-way. */
export const track = (b: B) => { b.shade(2.5, 0.75); b.plate("alu", 2.5, 0.75, 0.1, 0.1, 0, 0.05, 0); b.box("titan", 2.1, 0.02, 0.06, 0, 0.105, -0.05, 0.006); b.box("blue", 1.4, 0.026, 0.064, -0.35, 0.107, -0.05, 0.006); ["Placed", "Packed", "Shipped", "Delivered"].forEach((t, i) => { const x = -1.02 + i * 0.68; b.cyl(i < 3 ? "blue" : "titan", 0.09, 0.05, x, 0.125, -0.05); b.text(t, 0.1, x, 0.102, 0.23, "up", { align: "center" }); }); b.at(0.34, 0.15, -0.05, () => parcel(b, 0.44, 0.34, 0.34, "Order")); };

/** Two-group espresso machine. */
export const espresso = (b: B) => {
  b.shade(1.9, 1.1); b.box("ink", 1.8, 0.1, 1.0, 0, 0.08, 0, 0.03); b.box("alu", 1.9, 0.2, 1.05, 0, 0.22, 0, 0.05); for (let i = 0; i < 16; i++) b.box("ink", 0.05, 0.006, 0.5, -0.75 + i * 0.1, 0.322, 0.22, 0.002);
  b.box("steel", 1.84, 0.7, 0.42, 0, 0.66, -0.3, 0.03); b.box("alu", 1.9, 0.38, 1.02, 0, 1.15, 0, 0.08); b.box("ink", 1.5, 0.2, 0.02, 0, 1.16, 0.51, 0.02); b.text("FB CAFE", 0.14, -0.62, 1.16, 0.522, "front", { m: "printw" }); for (const x of [0.3, 0.44, 0.58]) b.cyl("steel", 0.045, 0.03, x, 1.16, 0.525, "z");
  for (const x of [-0.45, 0.45]) { b.cyl("steel", 0.15, 0.14, x, 0.93, 0.2); b.cyl("titan", 0.12, 0.07, x, 0.83, 0.2); b.pipe("ink", [[x, 0.83, 0.3], [x, 0.8, 0.68]], 0.04, 0); b.cyl("steel", 0.02, 0.08, x, 0.76, 0.2); b.at(x, 0.325, 0.2, () => cup(b, 0.85)); }
  for (const x of [-0.86, 0.86]) b.pipe("steel", [[x, 1.0, 0.36], [x, 0.9, 0.5], [x, 0.5, 0.52]], 0.018, 0.06); b.on("steel", 1.7, 0.04, 0.8, 0, 1.35, -0.02, 0.012); for (let i = 0; i < 5; i++) b.at(-0.6 + i * 0.3, 1.39, -0.1 + (i % 2) * 0.18, () => cup(b, 0.7, false));
};
export const cup = (b: B, s = 1, full = true) => b.at(0, 0, 0, () => { b.cyl("ceramic", 0.2, 0.02, 0, 0.014, 0); b.add("ceramic", new THREE.LatheGeometry([[0.07, 0], [0.12, 0.05], [0.155, 0.15], [0.165, 0.2], [0.15, 0.2], [0.14, 0.15], [0.05, 0.03], [0, 0.03]].map(([r, y]) => new THREE.Vector2(r, y)), 48), 0, 0.02, 0); b.ring("ceramic", 0.05, 0.013, 0.18, 0.13, 0, "front"); if (full) b.cyl("#6b4023", 0.147, 0.01, 0, 0.19, 0); }, 0, 0, 0, s);
/** Keypad for a one-time code. */
export const otp = (b: B) => { const y = base(b, 1.35, 0.75, { name: "Phone OTP" }); for (let i = 0; i < 4; i++) { b.on(i < 3 ? "blue" : "ceramic", 0.25, 0.14, 0.32, (i - 1.5) * 0.3, y, 0, 0.03); if (i < 3) b.text("•", 0.34, (i - 1.5) * 0.3, y + 0.143, 0, "up", { m: "printw", align: "center" }); } };
export const signIn = (id: string, name: string, m: Mat = "ceramic") => (b: B) => { const y = base(b, 1.05, 0.75, { name }); b.slab(m, 0.92, 0.92, 0.16, 0.16, 0, y + 0.47, -0.02); if (brandPath(id)) b.logo(id, 0.5, 0, y + 0.47, 0.064, "front", m === "ceramic" ? "printb" : "printw"); };
/** Three nested trays: each level holds the one above. */
export const tier = (b: B, w: number, d: number, h: number, m: Mat, name: string) => { b.plate(m, w, d, h, 0.12, 0, h / 2, 0); b.text(name, h * 0.62, -w / 2 + 0.18, h / 2, d / 2 + 0.002, "front", { m: m === "blue" || m === "titan" ? "printw" : "print" }); b.box("led", 0.3, 0.014, 0.008, w / 2 - 0.32, h / 2, d / 2 + 0.002, 0.003); };
/** Small countertop display showing an ad. */
export const adStand = (b: B, on: boolean) => { b.slab("titan", 0.5, 0.86, 0.05, 0.06, 0, 0.47, 0); b.face("screen:ad", 0.42, 0.42 * 868 / 420 > 0.8 ? 0.8 : 0.42, 0, 0.47, 0.0275); b.on(on ? "blue" : "alu", 0.42, 0.05, 0.24, 0, 0, 0, 0.012); };
export { consoleBox, sheet };
