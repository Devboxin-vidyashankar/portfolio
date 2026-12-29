import * as THREE from "three";

type P = [number, number];
export interface Board {
  /** Size in world units. Points are [x, z] from the centre. */
  w: number; d: number;
  /** Signal bundles that carry moving light: n parallel traces. */
  routes: { pts: P[]; n?: number; gap?: number }[];
  /** Gold contact fields: x, z, width, depth, columns, rows. */
  pads?: [number, number, number, number, number, number][];
  /** White component outlines: x, z, width, depth. */
  marks?: [number, number, number, number][];
  scale?: number;
}
const specs = new Map<string, Board>();
export const defineBoard = (id: string, b: Board) => { specs.set(id, b); return `board:${id}` as const; };

/** Cuts square corners to 45 degrees, the way copper is routed. */
function chamfer(pts: P[], c: number): P[] {
  const out: P[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, d] = [pts[i - 1], pts[i], pts[i + 1]];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(d[0] - b[0], d[1] - b[1]), k = Math.min(c, l1 / 2, l2 / 2);
    out.push([b[0] + ((a[0] - b[0]) / l1) * k, b[1] + ((a[1] - b[1]) / l1) * k], [b[0] + ((d[0] - b[0]) / l2) * k, b[1] + ((d[1] - b[1]) / l2) * k]);
  }
  return [...out, pts[pts.length - 1]];
}
/** Shifts a path sideways, keeping corners mitred. */
function offset(pts: P[], o: number): P[] {
  const n = pts.slice(1).map((p, i): P => { const x = p[0] - pts[i][0], y = p[1] - pts[i][1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; });
  return pts.map((p, i) => {
    const a = n[Math.max(0, i - 1)], b = n[Math.min(n.length - 1, i)];
    const mx = a[0] + b[0], my = a[1] + b[1], l = Math.hypot(mx, my) || 1, k = o / Math.max(0.4, (mx * a[0] + my * a[1]) / l);
    return [p[0] + (mx / l) * k, p[1] + (my / l) * k];
  });
}

const cache = new Map<string, { map: THREE.Texture; flow: THREE.Texture }>();
export function boardTextures(id: string) {
  let hit = cache.get(id);
  if (hit) return hit;
  const b = specs.get(id)!;
  const k = b.scale ?? Math.min(2048 / Math.max(b.w, b.d), 380);
  const W = Math.round(b.w * k), H = Math.round(b.d * k);
  const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d")!; x.translate(W / 2, H / 2); x.lineCap = "round"; x.lineJoin = "round"; return x; };
  const m = mk(), f = mk();
  let seed = [...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 2147483647, 17);
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const g = m.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2);
  g.addColorStop(0, "#173a6e"); g.addColorStop(0.5, "#112c57"); g.addColorStop(1, "#0d2347");
  m.fillStyle = g; m.fillRect(-W / 2, -H / 2, W, H);
  f.fillStyle = "#000"; f.fillRect(-W / 2, -H / 2, W, H);

  // Background routing: quiet bundles in slightly lighter solder mask, each ending in vias.
  const u = k * 0.034;
  for (let i = 0; i < 74; i++) {
    let x = (rnd() - 0.5) * W, y = (rnd() - 0.5) * H, dir = Math.floor(rnd() * 4) * 2;
    const n = 1 + Math.floor(rnd() * 5), pts: P[] = [[x, y]];
    for (let s = 0; s < 3; s++) {
      const len = k * (0.18 + rnd() * 0.75), a = (dir * Math.PI) / 4;
      x += Math.cos(a) * len; y += Math.sin(a) * len; pts.push([x, y]);
      dir += rnd() > 0.5 ? 1 : -1;
    }
    for (let j = 0; j < n; j++) {
      const p = offset(pts, (j - n / 2) * u);
      m.strokeStyle = "#21508f"; m.lineWidth = u * 0.36; m.beginPath(); p.forEach((q, t) => (t ? m.lineTo(...q) : m.moveTo(...q))); m.stroke();
      for (const q of [p[0], p[p.length - 1]]) { m.fillStyle = "#b98f4a"; m.beginPath(); m.arc(q[0], q[1], u * 0.42, 0, 7); m.fill(); m.fillStyle = "#0a1a36"; m.beginPath(); m.arc(q[0], q[1], u * 0.19, 0, 7); m.fill(); }
    }
  }
  // Component outlines and reference marks.
  m.strokeStyle = "#c9d6ea"; m.lineWidth = Math.max(1, k * 0.006);
  for (const [x, z, w, d] of b.marks ?? []) { m.strokeRect((x - w / 2) * k, (z - d / 2) * k, w * k, d * k); m.fillStyle = "#c9d6ea"; m.beginPath(); m.arc((x - w / 2 - 0.05) * k, (z - d / 2) * k, k * 0.014, 0, 7); m.fill(); }
  // Signal bundles.
  for (const r of b.routes) {
    const n = r.n ?? 4, gap = r.gap ?? 0.045;
    for (let j = 0; j < n; j++) {
      const p = offset(chamfer(r.pts, 0.22), (j - (n - 1) / 2) * gap).map(([x, y]): P => [x * k, y * k]);
      const total = p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
      m.strokeStyle = "#5f86c4"; m.lineWidth = k * gap * 0.4; m.beginPath(); p.forEach((q, t) => (t ? m.lineTo(...q) : m.moveTo(...q))); m.stroke();
      f.lineWidth = k * gap * 0.46;
      let run = 0;
      p.slice(1).forEach((q, i) => {
        const a = p[i], l = Math.hypot(q[0] - a[0], q[1] - a[1]), steps = Math.max(1, Math.ceil(l / 7));
        for (let s = 0; s < steps; s++) {
          const t0 = s / steps, t1 = (s + 1) / steps;
          f.strokeStyle = `rgb(255,${Math.round(((run + l * t0) / total) * 127 + 2)},0)`;
          f.beginPath(); f.moveTo(a[0] + (q[0] - a[0]) * t0, a[1] + (q[1] - a[1]) * t0); f.lineTo(a[0] + (q[0] - a[0]) * t1, a[1] + (q[1] - a[1]) * t1); f.stroke();
        }
        run += l;
      });
    }
  }
  for (const [x, z, w, d, cols, rows] of b.pads ?? []) {
    const cw = (w * k) / cols, ch = (d * k) / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const px = (x - w / 2) * k + i * cw + cw * 0.2, py = (z - d / 2) * k + j * ch + ch * 0.2;
      m.fillStyle = "#d8b065"; m.fillRect(px, py, cw * 0.6, ch * 0.6);
      f.fillStyle = "#0000ff"; f.fillRect(px, py, cw * 0.6, ch * 0.6);
    }
  }
  const tex = (c: CanvasRenderingContext2D, srgb: boolean) => { const t = new THREE.CanvasTexture(c.canvas); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  hit = { map: tex(m, true), flow: tex(f, false) };
  cache.set(id, hit);
  return hit;
}
