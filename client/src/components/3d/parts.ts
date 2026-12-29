import * as THREE from "three";
import { bevelBox, geo, type Builder } from "./build";
import type { Mat } from "./materials";
import { screenAspect } from "./screens";

/**
 * Hardware used across the scenes. Every function draws one object standing on y = 0 with its front toward +z,
 * into the builder it is given. Move and turn objects with b.at(...).
 */
type B = Builder;

export const screw = (b: B, x: number, y: number, z: number, r = 0.045) => { b.cyl("steel", r, 0.03, x, y + 0.012, z, "y", r, 20); b.cyl("ink", r * 0.45, 0.004, x, y + 0.028, z, "y", r * 0.45, 6); };
/** A row of small lights. */
const lights = (b: B, n: number, x: number, y: number, z: number, step = 0.06, m: Mat[] = ["ledg", "led"]) => { for (let i = 0; i < n; i++) b.box(m[i % m.length], 0.026, 0.026, 0.012, x + i * step, y, z, 0.004); };
/** Ventilation slots across a front panel. */
export const slots = (b: B, n: number, w: number, h: number, x: number, y: number, z: number, step = w / n, side = false) => { for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * step; if (side) b.box("ink", 0.012, h, step * 0.5, x, y, z + o, 0.004); else b.box("ink", step * 0.5, h, 0.012, x + o, y, z, 0.004); } };
/** Perforated grille: rows of dark round holes would be costly, hexagonal pins read the same. */
const grille = (b: B, cols: number, rows: number, x: number, y: number, z: number, p = 0.07) => { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) b.cyl("ink", p * 0.36, 0.012, x + (i - (cols - 1) / 2 + (j % 2) * 0.5) * p, y + (j - (rows - 1) / 2) * p * 0.88, z, "z", p * 0.36, 6); };

/** Low base with a printed nameplate: the common footing of components in a system diagram. */
export function base(b: B, w: number, d: number, o: { name?: string; h?: number; m?: Mat; led?: boolean } = {}) {
  const h = o.h ?? 0.12;
  b.shade(w, d, 0, 0, 0, 0.2);
  b.plate("rubber", w - 0.1, d - 0.1, 0.04, 0.05, 0, 0.02, 0);
  b.plate(o.m ?? "alu", w, d, h, 0.07, 0, 0.03 + h / 2, 0);
  if (o.name) b.text(o.name, 0.13, 0, 0.032 + h / 2, d / 2 + 0.002, "front", { align: "center", max: w * 0.8 });
  if (o.led !== false) b.box("led", 0.05, 0.018, 0.01, w / 2 - 0.11, 0.03 + h / 2, d / 2 + 0.002, 0.004);
  return 0.03 + h;
}

export function monitor(b: B, screen: string, w = 1.6, o: { stand?: boolean; m?: Mat } = {}) {
  const h = w / screenAspect(screen), y = o.stand === false ? h / 2 : h / 2 + w * 0.2, t = 0.05;
  if (o.stand !== false) {
    b.shade(w * 0.36, w * 0.24);
    b.plate("alu", w * 0.36, w * 0.24, 0.03, 0.05, 0, 0.015, 0);
    b.at(0, 0, -w * 0.07, () => b.box("alu", w * 0.11, w * 0.42, 0.035, 0, w * 0.21, 0, 0.012), 0, -0.1);
  }
  b.slab(o.m ?? "alu", w + 0.07, h + 0.07, t, 0.05, 0, y, -t / 2);
  b.slab("ink", w + 0.045, h + 0.045, 0.014, 0.04, 0, y, 0.003);
  b.face(`screen:${screen}`, w, h, 0, y, 0.0115);
  return y;
}
export function laptop(b: B, screen: string, w = 1.7, open = 0.32) {
  const h = w / screenAspect(screen), d = w * 0.66;
  b.shade(w, d, 0, 0, 0, 0.26);
  b.plate("alu", w + 0.08, d, 0.055, 0.07, 0, 0.035, 0);
  b.plate("ink", w * 0.86, d * 0.44, 0.008, 0.025, 0, 0.063, -d * 0.13);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) { if (r === 4 && c > 3 && c < 9) { if (c === 6) b.box("titan", w * 0.32, 0.014, d * 0.068, 0, 0.069, -d * 0.13 + 2 * d * 0.084, 0.004); continue; } b.box("titan", w * 0.055, 0.014, d * 0.068, (c - 6) * w * 0.0645, 0.069, -d * 0.13 + (r - 2) * d * 0.084, 0.004); }
  b.plate("titan", w * 0.36, d * 0.27, 0.004, 0.02, 0, 0.0635, d * 0.29);
  b.at(0, 0.06, -d / 2 + 0.02, () => { b.slab("alu", w + 0.08, h + 0.1, 0.035, 0.06, 0, h / 2 + 0.05, -0.02); b.slab("ink", w + 0.05, h + 0.07, 0.012, 0.045, 0, h / 2 + 0.05, 0); b.face(`screen:${screen}`, w, h, 0, h / 2 + 0.055, 0.0072); b.cyl("titan", 0.022, w * 0.7, 0, 0, 0, "x"); }, 0, -open);
}
/** Standing on its lower edge, leaning back slightly when `lean` is set. */
export function phone(b: B, screen: string, h = 1.2, lean = 0.12) {
  const w = h * screenAspect(screen);
  b.shade(w, 0.12, 0, 0, 0, 0.16);
  b.at(0, 0, 0, () => {
    b.slab("titan", w + 0.05, h + 0.05, 0.085, 0.085, 0, h / 2 + 0.025, 0);
    b.slab("ink", w + 0.034, h + 0.034, 0.012, 0.078, 0, h / 2 + 0.025, 0.041);
    b.face(`screen:${screen}`, w * 0.965, h * 0.975, 0, h / 2 + 0.025, 0.0482);
    b.slab("ink", w * 0.26, h * 0.026, 0.004, h * 0.012, 0, h * 0.955 + 0.02, 0.0495);
    b.box("titan", 0.014, h * 0.12, 0.03, w / 2 + 0.028, h * 0.68, 0, 0.005);
  }, 0, -lean);
  // Easel foot.
  b.at(0, 0, -h * 0.27, () => b.box("alu", w * 0.4, h * 0.46, 0.02, 0, h * 0.22, 0, 0.008), 0, 0.4);
}

/** One rack unit, `h` high. kinds: drives, blades, network, compute. */
export function unit(b: B, kind: "drives" | "network" | "compute" | "gateway", w: number, h: number, d: number, o: { name?: string; logo?: string } = {}) {
  const z = d / 2, y = h / 2;
  b.box("ink", w - 0.06, h - 0.02, d, 0, y, 0, 0.012);
  b.box("alu", w, h - 0.024, 0.035, 0, y, z, 0.012);
  for (const s of [-1, 1]) { b.box("titan", 0.045, h - 0.05, 0.05, s * (w / 2 - 0.03), y, z + 0.028, 0.01); }
  const f = z + 0.019, L = -w / 2 + 0.1, W = w - 0.2;
  if (kind === "drives") {
    const n = Math.round(W * 0.62 / 0.13);
    for (let i = 0; i < n; i++) { const x = L + W * 0.38 + 0.07 + i * ((W * 0.62) / n); b.box("ink", (W * 0.62) / n - 0.018, h * 0.72, 0.02, x, y, f, 0.006); b.box("titan", (W * 0.62) / n - 0.05, h * 0.42, 0.014, x, y + h * 0.06, f + 0.012, 0.004); b.box(i % 3 ? "ledg" : "led", 0.022, 0.018, 0.01, x, y - h * 0.26, f + 0.012, 0.003); }
  } else if (kind === "network" || kind === "gateway") {
    const n = Math.floor((W * 0.6) / 0.115);
    for (let i = 0; i < n; i++) for (const r of h > 0.3 ? [-1, 1] : [0]) { const x = L + W * 0.4 + 0.05 + i * 0.115; b.box("ink", 0.09, 0.085, 0.02, x, y + r * h * 0.2, f, 0.006); b.box("gold", 0.05, 0.012, 0.01, x, y + r * h * 0.2 + 0.024, f + 0.007, 0.002); b.box((i + r) % 3 ? "ledg" : "led", 0.018, 0.012, 0.008, x + 0.028, y + r * h * 0.2 + 0.055, f, 0.002); }
  } else grille(b, Math.floor((W * 0.56) / 0.07), Math.max(2, Math.floor((h - 0.08) / 0.062)), w * 0.17, y, f);
  if (o.logo) b.logo(o.logo, Math.min(0.17, h * 0.6), L + 0.1, y, f + 0.002);
  if (o.name) b.text(o.name, Math.min(0.12, h * 0.42), L + (o.logo ? 0.23 : 0.02), y, f + 0.002, "front", { max: W * (o.logo ? 0.25 : 0.34) });
}
/** Open rack frame with `H` of usable height. Units go in from y = 0.12 up. */
export function rackFrame(b: B, w: number, d: number, H: number) {
  b.shade(w + 0.16, d, 0, 0, 0, 0.3);
  b.plate("titan", w + 0.2, d + 0.06, 0.08, 0.05, 0, 0.06, 0); b.plate("titan", w + 0.2, d + 0.06, 0.07, 0.05, 0, H + 0.15, 0);
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) { b.box("titan", 0.07, H, 0.07, x * (w / 2 + 0.055), H / 2 + 0.11, z * (d / 2 - 0.03), 0.012); b.cyl("rubber", 0.05, 0.04, x * (w / 2), 0.012, z * (d / 2 - 0.08), "y", 0.05, 16); }
    b.box("smoke", 0.016, H - 0.02, d - 0.14, x * (w / 2 + 0.07), H / 2 + 0.11, 0, 0.004);
  }
  slots(b, 16, w * 0.8, 0.006, 0, H + 0.187, 0, (w * 0.8) / 16);
}
/** Rack filled with units, listed from top to bottom. */
export function rack(b: B, w: number, d: number, units: [Parameters<typeof unit>[1], number, { name?: string; logo?: string }?][]) {
  const H = units.reduce((s, u) => s + u[1] + 0.03, 0);
  rackFrame(b, w, d, H);
  let y = H + 0.11;
  for (const [k, h, o] of units) { y -= h + 0.03; b.at(0, y, 0.01, () => unit(b, k, w, h, d - 0.1, o)); }
  return H + 0.19;
}

/** Storage node: platters on a spindle under a glass cylinder. A database, made of the thing databases are written on. */
export function storage(b: B, r: number, n: number, o: { name?: string; logo?: string; m?: Mat } = {}) {
  const w = r * 2 + 0.34, top = base(b, w, w, { name: o.name, h: 0.16 });
  b.cyl(o.m ?? "titan", r + 0.08, 0.07, 0, top + 0.035, 0, "y", r + 0.08, 64);
  b.ring("led", r + 0.04, 0.012, 0, top + 0.075, 0);
  const s = 0.15;
  for (let i = 0; i < n; i++) {
    const y = top + 0.14 + i * s;
    b.cyl("steel", r - 0.03, 0.022, 0, y, 0, "y", r - 0.03, 72); b.cyl("titan", r * 0.27, s - 0.03, 0, y + s / 2, 0, "y", r * 0.27, 32);
    b.box("alu", r * 1.02, 0.018, 0.075, r * 0.55, y + s * 0.5, r * 0.36, 0.006);
  }
  const H = n * s + 0.12;
  b.cyl("titan", 0.045, H, r * 0.86, top + H / 2 + 0.05, r * 0.52, "y", 0.045, 20);
  b.add("glass", tubeWall(r + 0.05, H), 0, top + 0.07 + H / 2, 0);
  b.cyl("alu", r + 0.085, 0.1, 0, top + H + 0.12, 0, "y", r + 0.085, 72); b.cyl("ink", r * 0.72, 0.012, 0, top + H + 0.172, 0, "y", r * 0.72, 64);
  if (o.logo) b.logo(o.logo, r * 0.92, 0, top + H + 0.18, 0, "up", "printw");
  return top + H + 0.18;
}
const tubeWall = (r: number, h: number) => geo(`tw${r}|${h}`, () => new THREE.CylinderGeometry(r, r, h, 72, 1, true));

/** Memory sticks in a tray: a store that lives in RAM. */
export function memory(b: B, n: number, o: { name?: string; logo?: string; w?: number } = {}) {
  const w = o.w ?? 1.04, d = 1.04, top = base(b, w, d, { name: o.name, h: 0.16 });
  b.box("ink", w - 0.14, 0.09, d - 0.2, 0, top + 0.045, 0, 0.012);
  for (let i = 0; i < n; i++) {
    const z = (i - (n - 1) / 2) * ((d - 0.34) / Math.max(1, n - 1));
    b.box("mask", w - 0.24, 0.5, 0.026, 0, top + 0.33, z, 0.005); b.box("gold", w - 0.3, 0.03, 0.03, 0, top + 0.105, z, 0.003);
    b.box(i === n - 1 ? "blue" : "alu", w - 0.26, 0.36, 0.062, 0, top + 0.385, z, 0.014); b.box("led", w - 0.3, 0.022, 0.05, 0, top + 0.578, z, 0.005);
  }
  if (o.logo) b.logo(o.logo, 0.24, 0, top + 0.385, (d - 0.34) / 2 + 0.034, "front", "printw");
  return top + 0.6;
}

/** Processor package on its substrate. The mark is etched into the lid. */
export function chip(b: B, s: number, o: { logo?: string; name?: string; m?: Mat; y?: number; pins?: boolean } = {}) {
  const y = o.y ?? 0;
  b.shade(s, s, 0, y, 0, s * 0.16);
  if (o.pins !== false) { const n = Math.max(6, Math.round(s * 11)), p = (s * 0.86) / n; for (let i = 0; i < n; i++) { const k = (i - (n - 1) / 2) * p; for (const q of [-1, 1]) { b.box("gold", p * 0.42, 0.022, 0.09, k, y + 0.014, q * (s / 2 + 0.03), 0.004); b.box("gold", 0.09, 0.022, p * 0.42, q * (s / 2 + 0.03), y + 0.014, k, 0.004); } } }
  b.plate("ink", s, s, 0.075, 0.03, 0, y + 0.045, 0);
  b.plate(o.m ?? "steel", s * 0.78, s * 0.78, 0.07, 0.06, 0, y + 0.115, 0);
  const t = y + 0.152, w: Mat = o.m === "ink" || o.m === "blue" ? "printw" : "print";
  if (o.logo) b.logo(o.logo, s * (o.name ? 0.3 : 0.42), 0, t, o.name ? -s * 0.09 : 0, "up", w);
  if (o.name) b.text(o.name, s * 0.15, 0, t, o.logo ? s * 0.19 : 0, "up", { align: "center", m: w, max: s * 0.66 });
  return t;
}
/** Finned heatsink. */
export function fins(b: B, w: number, h: number, d: number, n: number, m: Mat = "alu", y = 0) { b.box(m, w, 0.05, d, 0, y + 0.025, 0, 0.01); for (let i = 0; i < n; i++) b.box(m, (w / n) * 0.34, h, d, (i - (n - 1) / 2) * ((w * 0.97) / n), y + h / 2 + 0.03, 0, 0.006); }

/** Accelerator module: heatsink over a board, with a blue shroud. */
export function accelerator(b: B, w: number, d: number, o: { name?: string; logo?: string } = {}) {
  b.shade(w, d, 0, 0, 0, 0.16);
  b.plate("mask", w, d, 0.04, 0.03, 0, 0.05, 0); b.box("gold", w * 0.72, 0.03, 0.05, 0, 0.05, -d / 2 - 0.02, 0.004);
  b.at(0, 0.07, -d * 0.14, () => fins(b, w * 0.9, 0.24, d * 0.62, Math.round(w * 14)));
  b.box("titan", w * 0.94, 0.2, d * 0.28, 0, 0.17, d * 0.34, 0.03);
  if (o.logo) b.logo(o.logo, 0.17, -w * 0.33, 0.17, d * 0.48 + 0.003, "front", "printw");
  if (o.name) b.text(o.name, 0.12, o.logo ? -w * 0.33 + 0.14 : 0, 0.17, d * 0.48 + 0.003, "front", { m: "printw", max: w * 0.6, align: o.logo ? "left" : "center" });
}

/** Freight container with corrugated walls, corner castings and locking bars on the doors. */
export function container(b: B, w: number, m: Mat, o: { name?: string; logo?: string } = {}) {
  const h = w * 0.42, d = w * 0.42, n = 15;
  b.shade(w, d, 0, 0, 0, 0.16);
  b.box(m, w - 0.05, h - 0.05, d - 0.05, 0, h / 2, 0, 0.01);
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * ((w - 0.14) / n); if (o.name && Math.abs(x) < w * 0.24) { b.box(m, ((w - 0.14) / n) * 0.5, 0.022, d - 0.03, x, h - 0.02, 0, 0.004); b.box(m, ((w - 0.14) / n) * 0.5, h - 0.12, 0.03, x, h / 2, -d / 2 + 0.018, 0.006); } else b.box(m, ((w - 0.14) / n) * 0.5, h - 0.03, d - 0.024, x, h / 2, 0, 0.006); }
  for (const y of [0.025, h - 0.025]) { for (const z of [-1, 1]) b.box(m, w, 0.045, 0.04, 0, y, z * (d / 2 - 0.02), 0.008); for (const x of [-1, 1]) b.box(m, 0.04, 0.045, d, x * (w / 2 - 0.02), y, 0, 0.008); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { b.box(m, 0.045, h, 0.045, x * (w / 2 - 0.022), h / 2, z * (d / 2 - 0.022), 0.008); for (const y of [0.03, h - 0.03]) b.box("titan", 0.07, 0.06, 0.07, x * (w / 2 - 0.03), y, z * (d / 2 - 0.03), 0.01); }
  for (const z of [-0.3, -0.12, 0.12, 0.3]) { b.cyl("steel", 0.011, h - 0.08, w / 2 + 0.014, h / 2, z * d, "y", 0.011, 10); b.box("steel", 0.02, 0.03, 0.06, w / 2 + 0.016, h * 0.4, z * d + 0.02, 0.005); }
  if (o.name) { const k = Math.min(0.17, h * 0.4); if (o.logo) b.logo(o.logo, k * 1.15, -w * 0.15, h / 2, d / 2 - 0.018, "front", "printw"); b.text(o.name, k, o.logo ? -w * 0.05 : 0, h / 2, d / 2 - 0.018, "front", { m: "printw", max: w * (o.logo ? 0.28 : 0.42), align: o.logo ? "left" : "center" }); }
  return h;
}

/** A printed sheet standing at an angle on a thin metal rest. */
export function sheet(b: B, screen: string, h = 1.1, lean = 0.2) {
  const w = h * screenAspect(screen);
  b.shade(w, 0.1, 0, 0, 0, 0.14);
  b.box("alu", w * 0.6, 0.05, 0.16, 0, 0.025, 0, 0.012);
  b.at(0, 0.03, 0, () => { b.box("paper", w, h, 0.02, 0, h / 2, 0, 0.004); b.face(`screen:${screen}`, w * 0.985, h * 0.985, 0, h / 2, 0.0112); }, 0, -lean);
}
/** Access-control module: a reader with a keyhole and a status ring. */
export function guard(b: B, w = 0.9, o: { name?: string; h?: number } = {}) {
  const h = o.h ?? w * 0.95;
  b.shade(w, w * 0.42, 0, 0, 0, 0.18);
  b.slab("alu", w, h, w * 0.4, 0.1, 0, h / 2, 0); b.slab("ink", w * 0.84, h * 0.84, 0.02, 0.07, 0, h / 2, w * 0.2 + 0.004);
  const z = w * 0.2 + 0.018, y = h * 0.58;
  b.ring("led", w * 0.24, 0.014, 0, y, z, "front"); b.cyl("steel", w * 0.17, 0.03, 0, y, z, "z"); b.cyl("ink", w * 0.055, 0.012, 0, y + w * 0.03, z + 0.014, "z", w * 0.055, 20); b.box("ink", w * 0.045, w * 0.13, 0.012, 0, y - w * 0.04, z + 0.014, 0.006);
  if (o.name) b.text(o.name, w * 0.12, 0, h * 0.2, z, "front", { m: "printw", align: "center", max: w * 0.74 });
  return h;
}
/** Arch that requests pass through, with a lit inner edge. */
export function portal(b: B, w: number, h: number, d: number, name?: string) {
  b.shade(w, d, 0, 0, 0, 0.2);
  b.slab("alu", w, h, d, 0.12, 0, h / 2, 0, [{ w: w * 0.66, d: h * 0.62, r: 0.06, z: h * 0.09 }]);
  b.box("titan", w + 0.08, 0.07, d + 0.1, 0, 0.035, 0, 0.02);
  for (const z of [-1, 1]) { b.box("led", w * 0.6, 0.014, 0.01, 0, h * 0.74, z * (d / 2 - 0.05), 0.003); }
  b.box("smoke", w * 0.64, h * 0.6, 0.014, 0, h * 0.42, 0, 0.003);
  if (name) b.text(name, Math.min(0.15, h * 0.12), 0, h * 0.88, d / 2 + 0.002, "front", { align: "center", max: w * 0.84 });
}
/** Handheld-size terminal box with an angled display, for tools and consoles. */
export function consoleBox(b: B, screen: string, w = 1, name?: string) {
  const h = w / screenAspect(screen), d = w * 0.62;
  b.shade(w, d, 0, 0, 0, 0.18);
  b.plate("alu", w + 0.1, d, 0.16, 0.08, 0, 0.1, 0); b.plate("rubber", w, d - 0.1, 0.03, 0.05, 0, 0.012, 0);
  b.at(0, 0.17, -d * 0.18, () => { b.slab("titan", w + 0.08, h + 0.08, 0.06, 0.05, 0, h / 2 + 0.03, -0.03); b.slab("ink", w + 0.05, h + 0.05, 0.012, 0.04, 0, h / 2 + 0.03, 0.003); b.face(`screen:${screen}`, w, h, 0, h / 2 + 0.03, 0.0105); }, 0, -0.3);
  if (name) b.text(name, 0.11, 0, 0.1, d / 2 + 0.002, "front", { align: "center", max: w * 0.9 });
  lights(b, 2, w * 0.36, 0.182, d * 0.36);
}
/** Coin with a raised rim and mark. */
export function coin(b: B, r: number, t: number, m: Mat = "gold", logo?: string) { b.cyl(m, r, t, 0, 0, 0, "y", r, 72); b.ring(m, r * 0.9, t * 0.16, 0, t / 2, 0); if (logo) b.logo(logo, r * 0.9, 0, t / 2 + 0.003, 0, "up"); const n = 60, g = bevelBox(0.012, t * 0.86, 0.02, 0.003); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; b.add(m, g, Math.cos(a) * r, 0, Math.sin(a) * r, 0, -a, 0); } }
/** Bars standing in a machined tray. `ghost` onward are glass: values that have not happened yet. */
export function chart(b: B, v: number[], w: number, d: number, o: { ghost?: number; m?: Mat; h?: number } = {}) {
  const s = w / v.length, top = 0.09;
  b.shade(w + 0.14, d + 0.14, 0, 0, 0, 0.16); b.plate("alu", w + 0.16, d + 0.16, 0.08, 0.05, 0, 0.045, 0);
  v.forEach((k, i) => { const x = (i - (v.length - 1) / 2) * s, h = k * (o.h ?? 1), g = i >= (o.ghost ?? 99); b.on(g ? "glass" : (o.m ?? "blue"), s * 0.62, h, d * 0.8, x, top, 0, 0.012); if (g) b.on("led", s * 0.62, 0.012, d * 0.8, x, top + h, 0, 0.004); else b.on("steel", s * 0.62, 0.02, d * 0.8, x, top + h, 0, 0.006); });
}

/** Small block that carries one technology's mark, like a labelled key. */
export function key(b: B, logo: string, s = 0.62, m: Mat = "ceramic", h = 0.24) {
  b.shade(s, s, 0, 0, 0, 0.14); b.plate("alu", s + 0.05, s + 0.05, 0.06, 0.09, 0, 0.03, 0); b.plate(m, s - 0.02, s - 0.02, h, 0.09, 0, 0.06 + h / 2, 0);
  b.logo(logo, s * 0.52, 0, 0.0625 + h, 0, "up", m === "ceramic" ? "print" : "printw");
}
/** Edge appliance: a low round puck with a light ring. */
export function puck(b: B, r: number, logo: string | null, name?: string) {
  b.shade(r * 1.5, r * 1.5, 0, 0, 0, r * 0.5); b.cyl("rubber", r * 0.92, 0.05, 0, 0.025, 0, "y", r * 0.92, 72); b.cyl("ceramic", r, 0.26, 0, 0.17, 0, "y", r * 0.94, 96); b.ring("led", r * 0.985, 0.012, 0, 0.12, 0); b.cyl("alu", r * 0.72, 0.03, 0, 0.31, 0, "y", r * 0.72, 72);
  if (logo) b.logo(logo, r * 0.66, 0, 0.328, name ? -r * 0.12 : 0, "up"); if (name) b.text(name, r * (logo ? 0.2 : 0.42), 0, 0.328, logo ? r * 0.38 : 0, "up", { align: "center", max: r * 1.1 });
}
