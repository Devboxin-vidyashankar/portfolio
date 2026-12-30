/**
 * The campus as plain data: what stands where. No materials and no rendering, so a test can check that the camera
 * never flies through a wall.
 */
export type Shape = "box" | "cyl" | "taper" | "ring" | "arch" | "ball" | "tree";
export type Surface =
  | "glass" | "glassTeal" | "glassDeep" | "white" | "metal" | "dark" | "paving" | "rack"
  | "glow" | "violet" | "warm" | "leaf" | "grass" | "wood";

export interface Part {
  shape: Shape; m: Surface;
  /** Centre. */
  x: number; y: number; z: number;
  /** Size: full width, height and depth. Rings and arches: diameter, diameter, thickness scale. */
  sx: number; sy: number; sz: number;
  rx?: number; ry?: number; rz?: number;
  /** Left out on small screens. */
  fine?: boolean;
}
export interface Sign { text: string; x: number; y: number; z: number; w: number; h: number; ry?: number }

/** A workstation, with or without someone at it. */
export interface Desk { x: number; y: number; z: number; ry: number; taken: boolean }
/** Someone who walks from one end of a line to the other and back. */
export interface Walk { x0: number; z0: number; x1: number; z1: number; y: number; speed: number; phase: number }

export const desks: Desk[] = [];
export const walks: Walk[] = [];
export const parts: Part[] = [];
export const signs: Sign[] = [];

let seed = 11;
export const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const range = (a: number, b: number) => a + (b - a) * rand();
const pick = <T,>(list: T[]) => list[Math.floor(rand() * list.length)];

const add = (shape: Shape, m: Surface, x: number, y: number, z: number, sx: number, sy: number, sz: number, o: Partial<Part> = {}) =>
  void parts.push({ shape, m, x, y, z, sx, sy, sz, ...o });
/** A box standing on height y. */
const block = (m: Surface, x: number, z: number, w: number, h: number, d: number, y = 0, o: Partial<Part> = {}) => add("box", m, x, y + h / 2, z, w, h, d, o);
const drum = (m: Surface, x: number, z: number, dia: number, h: number, y = 0, o: Partial<Part> = {}) => add("cyl", m, x, y + h / 2, z, dia, h, dia, o);

/** A tower with a podium, set-backs, floor plates and a crown. */
function tower(x: number, z: number, w: number, d: number, h: number, m: Surface = "glass", ry = 0) {
  block("white", x, z, w * 1.25, 2.4, d * 1.25, 0, { ry });
  const h1 = h * range(0.62, 0.78);
  block(m, x, z, w, h1, d, 2.4, { ry });
  block("metal", x, z, w * 1.04, 0.5, d * 1.04, 2.4 + h1, { ry });
  block(m, x, z, w * 0.76, h - h1, d * 0.76, 2.9 + h1, { ry });
  block("white", x, z, w * 0.8, 0.7, d * 0.8, 2.9 + h, { ry });
  block(rand() < 0.72 ? "glow" : "violet", x, z, w * 0.82, 0.16, d * 0.82, 3.6 + h, { ry });
  if (rand() < 0.5) { drum("metal", x, z, 0.3, h * 0.14, 3.7 + h, { fine: true }); add("ball", "warm", x, 3.8 + h * 1.14, z, 0.7, 0.7, 0.7, { fine: true }); }
  for (const s of [-1, 1]) block("white", x + Math.cos(ry) * s * w * 0.5, z - Math.sin(ry) * s * w * 0.5, 0.28, h1, 0.28, 2.4, { ry, fine: true });
}

/** A rounded tower of stacked floor plates. */
function rotunda(x: number, z: number, dia: number, h: number, m: Surface = "glassTeal") {
  drum("white", x, z, dia * 1.3, 1.6);
  drum(m, x, z, dia, h, 1.6);
  for (let y = 5.6; y < h; y += 4) drum("white", x, z, dia * 1.07, 0.32, y, { fine: y % 8 > 4 });
  drum("white", x, z, dia * 1.12, 0.9, h + 1.6);
  add("ring", "glow", x, h + 3.4, z, dia * 0.9, dia * 0.9, 1, { rx: Math.PI / 2 });
}

/** A glazed bridge between two buildings. */
function skybridge(x1: number, x2: number, y: number, z: number) {
  const w = Math.abs(x2 - x1), x = (x1 + x2) / 2;
  block("glassTeal", x, z, w, 3, 3.4, y);
  block("white", x, z, w, 0.35, 3.8, y - 0.35);
  block("white", x, z, w, 0.35, 3.8, y + 3);
  block("glow", x, z + 1.95, w, 0.08, 0.08, y - 0.25);
}

function tree(x: number, z: number, s = 1) {
  drum("metal", x, z, 0.28 * s, 1.6 * s, 0, { fine: true });
  add("tree", "leaf", x, 2.7 * s, z, 2.4 * s, 2.8 * s, 2.4 * s, { fine: true });
}

function lamp(x: number, z: number) {
  drum("metal", x, z, 0.18, 4.2, 0, { fine: true });
  add("ball", "warm", x, 4.4, z, 0.5, 0.5, 0.5, { fine: true });
}

const desk = (x: number, y: number, z: number, ry: number) => void desks.push({ x, y, z, ry, taken: rand() < 0.84 });
const stroll = (x0: number, z0: number, x1: number, z1: number, y = 0) => void walks.push({ x0, z0, x1, z1, y, speed: range(0.8, 1.45), phase: rand() * 100 });
/** Several people going each way along a stretch of pavement. */
const crowd = (n: number, x: number, spread: number, z0: number, z1: number, y = 0) => {
  for (let i = 0; i < n; i++) { const at = x + range(-spread, spread); stroll(at, z0 + range(-6, 6), at + range(-1, 1), z1 + range(-6, 6), y); }
};

/** An open-fronted office: timber floors, ceiling lights, glass balustrades and rows of desks. `side` is -1 left, 1 right. */
function office(side: number, inner: number, depth: number, z: number, length: number, floors: number) {
  const mid = side * (inner + depth / 2);
  for (let f = 0; f < floors; f++) {
    const y = f * 4.6;
    block("wood", mid, z, depth, 0.25, length, y);
    block("white", mid, z, depth + 0.3, 0.35, length + 0.3, y + 4.25);
    if (f) block("glassTeal", side * inner, z, 0.08, 1.05, length, y + 0.25, { fine: true });
    for (let lz = -length / 2 + 2; lz < length / 2; lz += 4) block("warm", mid, z + lz, depth * 0.72, 0.05, 0.22, y + 4.18);
    for (let dx = 2.4; dx < depth - 1; dx += 3.1) for (let lz = -length / 2 + 2.2; lz < length / 2 - 1; lz += 3.2) desk(side * (inner + dx), y + 0.25, z + lz, side * Math.PI / 2);
    stroll(side * (inner + 0.8), z - length / 2 + 1, side * (inner + 0.8), z + length / 2 - 1, y + 0.25);
  }
  block("white", side * (inner + depth + 0.25), z, 0.5, floors * 4.6, length);
  for (const e of [-1, 1]) block("metal", side * inner, z + e * length / 2, 0.35, floors * 4.6, 0.35);
}

/* ---------- Zone 1: the entrance ---------- */
for (const s of [-1, 1]) {
  block("white", s * 23, 78, 4, 26, 6);
  block("glow", s * 20.9, 78, 0.18, 24, 0.3, 1);
  tower(s * 46, 62, 15, 15, 40 + (s > 0 ? 8 : 0), "glass");
  tower(s * 38, 22, 13, 13, 58 - (s > 0 ? 6 : 0), "glassDeep", s * 0.18);
  tower(s * 68, 30, 18, 14, 74, "glassTeal", -s * 0.3);
}
block("white", 0, 78, 50, 2.6, 6, 26);
block("glow", 0, 81.1, 46, 0.18, 0.18, 26.4);
signs.push({ text: "TECHNOLOGY CAMPUS", x: 0, y: 27.3, z: 81.2, w: 30, h: 2.2 });
for (const s of [-1, 1]) { block("grass", s * 24, 112, 20, 0.12, 62); block("grass", s * 22, 38, 17, 0.12, 54, 0, { fine: true }); }
crowd(9, -10.5, 1.6, 150, 6); crowd(9, 10.5, 1.6, 6, 150); crowd(6, -5.5, 1, 100, 4); crowd(6, 5.5, 1, 4, 100);
for (let z = 120; z > 20; z -= 16) for (const s of [-1, 1]) tree(s * range(20, 32), z + range(-4, 4), range(1.2, 1.7));
for (let z = 150; z > 4; z -= 11) for (const s of [-1, 1]) {
  lamp(s * 9.5, z);
  if (z % 22 < 11) tree(s * 15, z + 5, range(0.9, 1.3));
}

/* The headquarters: two towers and a crown around an atrium the camera flies through. */
for (const s of [-1, 1]) {
  block("glass", s * 22, -18, 18, 42, 22, 14);
  office(s, 13, 17, -18, 22, 3);
  block("glow", s * 13, -6.8, 0.16, 13.8, 0.16);
  block("white", s * 30.6, -18, 0.8, 44, 23, 14);
  block("white", s * 8.6, -10, 1.6, 1.15, 5);
  desk(s * 10.2, 0, -10, -s * Math.PI / 2);
  block("glassDeep", s * 22, -18, 11, 14, 14, 56);
  block("white", s * 22, -18, 12, 0.8, 15, 70);
}
block("white", 0, -18, 29, 1.2, 21, 24);
block("glassTeal", 0, -18, 28, 18, 18, 25.2);
block("white", 0, -18, 60, 1.4, 22, 43.2);
block("glow", 0, -6.8, 60, 0.2, 0.2, 43.8);
crowd(5, -6, 2.4, 6, -44); crowd(5, 6, 2.4, -44, 6);
for (let i = 0; i < 4; i++) stroll(-11, -12 - i * 4, 11, -14 - i * 4);
signs.push({ text: "INNOVATION HEADQUARTERS", x: 0, y: 22, z: -6.6, w: 24, h: 1.8 });
for (let i = 0; i < 4; i++) block("white", 0, -2 - i * 1.6, 26 - i, 0.12, 0.9, 0.05 + i * 0.001);

/* ---------- Zone 2: the innovation building ---------- */
rotunda(28, -116, 30, 40);
tower(-40, -82, 14, 14, 44, "glass", 0.25);
tower(-46, -130, 16, 12, 62, "glassDeep", -0.15);
tower(58, -78, 13, 13, 52, "glass");
skybridge(-36, -8, 30, -146);
tower(-42, -148, 10, 10, 34, "glassTeal");
tower(0 - 3, -170, 7, 7, 4, "glass");
for (let i = 0; i < 9; i++) add("box", "white", 28 + Math.cos(i * 0.7) * 23, 12 + i * 3.6, -116 + Math.sin(i * 0.7) * 23, 5, 0.35, 2.2, { ry: -i * 0.7, fine: i % 2 > 0 });
for (let z = -50; z > -170; z -= 14) { tree(-24, z, range(0.9, 1.4)); lamp(8, z - 6); }
block("grass", -24, -108, 11, 0.12, 110);
for (let i = 0; i < 26; i++) { const a = rand() * 6.3, r = range(21, 28); stroll(28 + Math.cos(a) * r, -116 + Math.sin(a) * r, 28 + Math.cos(a + 0.5) * r, -116 + Math.sin(a + 0.5) * r); }
crowd(8, -10, 4, -44, -172); crowd(5, 4, 3, -172, -50);

/* ---------- Zone 3: technology infrastructure ---------- */
export const masts: [number, number, number][] = [[-30, 34, -212], [26, 40, -234], [-24, 44, -268], [34, 30, -288], [-36, 28, -306], [16, 46, -296]];
for (const [x, h, z] of masts) {
  drum("white", x, z, 5, 1.4);
  add("taper", "metal", x, h / 2, z, 2.6, h, 2.6);
  for (let k = 1; k < 4; k++) add("ring", k % 2 ? "glow" : "white", x, h * (0.45 + k * 0.17), z, 7 - k, 7 - k, 1, { rx: Math.PI / 2 });
  add("ball", "glow", x, h + 1.2, z, 2.4, 2.4, 2.4);
}
for (const [x, z] of [[-56, -200], [52, -205], [-58, -250], [56, -262], [-54, -312], [60, -318]] as const) tower(x, z, range(12, 17), range(12, 17), range(34, 66), pick<Surface>(["glass", "glassDeep", "glassTeal"]), range(-0.3, 0.3));
for (let i = 0; i < 6; i++) {
  const z = -205 - i * 20;
  for (const s of [-1, 1]) {
    block("dark", s * 19, z, 8, 5, 10);
    block(i % 2 ? "glow" : "violet", s * 14.9, z, 0.14, 0.14, 8.6, 3.6);
    block("white", s * 19, z, 8.4, 0.4, 10.4, 5);
  }
}

/* ---------- Zone 4: software engineering district ---------- */
for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
  const z = -338 - i * 34;
  tower(s * range(30, 36), z, 14, 16, range(30, 56), i % 2 ? "glassTeal" : "glass");
  tower(s * range(58, 70), z - 14, 13, 13, range(44, 80), "glassDeep", s * 0.2);
}
skybridge(-26, 26, 34, -356);
skybridge(-26, 26, 27, -424);
for (const s of [-1, 1]) for (const z of [-348, -386, -424]) office(s, 11.5, 10.5, z, 28, 2);
crowd(10, -7.5, 1.8, -322, -452); crowd(10, 7.5, 1.8, -452, -322);
crowd(5, -14, 3, -190, -310); crowd(5, 14, 3, -310, -190);
signs.push({ text: "SOFTWARE ENGINEERING", x: -22.4, y: 19, z: -372, w: 20, h: 9, ry: Math.PI / 2 });
signs.push({ text: "BUILD  TEST  SHIP", x: 22.4, y: 16, z: -406, w: 20, h: 9, ry: -Math.PI / 2 });
for (let z = -329; z > -450; z -= 38) { tree(-10, z, 0.9); tree(10, z, 0.9); }

/* ---------- Zone 5: cloud and data centre ---------- */
block("dark", 0, -545, 52, 0.3, 122);
for (const x of [-20, -13, 13, 20]) for (let z = -492; z > -600; z -= 4.6) {
  block("rack", x, z, 3.2, 8.4, 3.6, 0.3);
  block("metal", x, z, 3.4, 0.25, 3.8, 8.7);
  if (Math.abs(x) === 13) block("glow", x - Math.sign(x) * 1.75, z, 0.1, 0.1, 3.6, 0.45);
}
for (const s of [-1, 1]) {
  for (let z = -484; z >= -606; z -= 20.3) block("white", s * 27, z, 1.2, 19, 1.2);
  block("white", s * 27, -545, 2, 1, 124, 19);
  block("glow", s * 26, -545, 0.14, 0.14, 122, 18.8);
  block("glass", s * 31, -545, 1, 15, 118);
  block("glow", s * 4.6, -545, 0.22, 0.08, 118, 0.34);
}
for (let z = -484; z >= -606; z -= 20.3) block("white", 0, z, 55, 0.7, 0.9, 19.2);
/* Databases, as stacked platters. */
for (const [x, z] of [[-40, -500], [40, -522], [-42, -566], [42, -588]] as const) {
  for (let k = 0; k < 4; k++) { drum("white", x, z, 13, 3.4, k * 4.4); drum("glow", x, z, 12.4, 0.5, 3.6 + k * 4.4); }
}
crowd(3, -8.5, 1, -490, -590); crowd(3, 8.5, 1, -590, -490);
for (const z of [-505, -545, -585]) desk(-9.5, 0.3, z, -Math.PI / 2);
signs.push({ text: "CLOUD & DATA CENTRE", x: 0, y: 16, z: -605, w: 24, h: 2.2 });
tower(-66, -530, 16, 16, 58, "glassDeep");
tower(68, -556, 18, 14, 66, "glass");

/* ---------- Zone 6: AI research centre ---------- */
export const brain = { x: 9, y: 19, z: -702, r: 12 };
for (let i = 0; i < 6; i++) add("arch", i % 2 ? "glow" : "white", 0, 0, -642 - i * 22, 64 - Math.abs(i - 2.5) * 3, 64 - Math.abs(i - 2.5) * 3, i % 2 ? 0.5 : 1);
for (const s of [-1, 1]) {
  block("white", s * 31, -697, 3, 2.4, 112);
  block("glassTeal", s * 40, -697, 9, 17, 96);
  block("white", s * 40, -697, 10, 0.8, 98, 17);
  block("violet", s * 35.3, -697, 0.14, 0.14, 96, 12);
}
drum("white", brain.x, brain.z, 16, 1.2);
drum("violet", brain.x, brain.z, 13, 0.2, 1.2);
drum("metal", brain.x, brain.z, 4, 3, 1.2);
for (const k of [0, 1, 2]) add("ring", k === 1 ? "violet" : "glow", brain.x, 2.2 + k * 0.5, brain.z, 19 + k * 4, 19 + k * 4, 0.6, { rx: Math.PI / 2 });
for (const s of [-1, 1]) for (let z = -660; z > -744; z -= 5.5) { desk(s * 24, 0, z, s * Math.PI / 2); desk(s * 28, 0, z, s * Math.PI / 2); }
crowd(5, -15, 3, -645, -745); crowd(4, 22, 2, -745, -645);
signs.push({ text: "AI RESEARCH CENTRE", x: 0, y: 24, z: -636, w: 24, h: 2.2 });
tower(-62, -660, 15, 15, 54, "glass");
tower(64, -720, 14, 18, 70, "glassDeep");

/* ---------- Zone 7: the executive tower ---------- */
export const summit = { x: 34, z: -872 };
drum("white", summit.x, summit.z, 40, 3);
drum("glassTeal", summit.x, summit.z, 30, 9, 3);
drum("white", summit.x, summit.z, 34, 1, 12);
for (let i = 0; i < 24; i++) {
  const w = 20 - i * 0.42, y = 13 + i * 4;
  block(i % 6 < 3 ? "glass" : "glassTeal", summit.x, summit.z, w, 3.7, w, y, { ry: i * 0.052 });
  block("white", summit.x, summit.z, w + 0.7, 0.3, w + 0.7, y + 3.7, { ry: i * 0.052 });
}
add("ring", "glow", summit.x, 112, summit.z, 16, 16, 1, { rx: Math.PI / 2 });
drum("metal", summit.x, summit.z, 0.7, 18, 109);
add("ball", "warm", summit.x, 128, summit.z, 1.6, 1.6, 1.6);
tower(-52, -810, 15, 15, 48, "glassDeep", 0.2);
tower(-60, -876, 16, 16, 34, "glass");
tower(64, -810, 14, 14, 56, "glass", -0.2);
tower(-46, -946, 14, 14, 42, "glassTeal");
tower(52, -950, 16, 16, 50, "glassDeep");

crowd(12, 8, 8, -790, -915); crowd(8, -16, 7, -915, -790);

/* ---------- Zone 8: the portal ---------- */
export const portal = { y: 25, z: -1002, r: 23 };
drum("white", 0, portal.z, 52, 1);
add("ring", "white", 0, portal.y, portal.z, portal.r * 2.16, portal.r * 2.16, 1.3);
add("ring", "glow", 0, portal.y, portal.z + 0.4, portal.r * 1.98, portal.r * 1.98, 0.6);
add("ring", "violet", 0, portal.y, portal.z - 0.8, portal.r * 2.34, portal.r * 2.34, 0.3);
for (const s of [-1, 1]) block("white", s * 20, portal.z, 4, 14, 4);
for (let i = 0; i < 5; i++) block("glow", 0, -922 - i * 15, 12 - i, 0.1, 0.4, 0.06);
crowd(7, -7, 4, -930, -985); crowd(7, 7, 4, -985, -930);
signs.push({ text: "LET'S COLLABORATE", x: 0, y: 3.6, z: portal.z + 27, w: 18, h: 1.7 });

/* ---------- The city beyond: it has no edge the camera can see. ---------- */
for (const s of [-1, 1]) {
  for (let z = 120; z > -1400; z -= 34) for (let lane = 0; lane < 4; lane++) {
    if (rand() < 0.16) continue;
    const x = s * (96 + lane * 52 + range(-14, 14)), h = range(20, 58) + lane * range(6, 26), w = range(12, 24), d = range(12, 24), at = z + range(-10, 10);
    const m = pick<Surface>(["glass", "glass", "glassDeep", "glassTeal"]);
    if (lane === 0) tower(x, at, w, d, h, m, range(-0.3, 0.3));
    else { block(m, x, at, w, h, d, 0, { fine: lane > 2 }); block("white", x, at, w * 1.03, 0.8, d * 1.03, h, { fine: lane > 1 }); }
  }
}
for (let x = -300; x <= 300; x += 42) {
  const h = range(40, 130);
  block(pick<Surface>(["glass", "glassDeep", "glassTeal"]), x + range(-9, 9), -1190 + range(-70, 50), range(16, 28), h, 20);
}
