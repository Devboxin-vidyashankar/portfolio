import * as THREE from "three";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { brandPath } from "@/components/common/TechIcon";
import { slot } from "./atlas";
import type { Mat } from "./materials";

export type V3 = [number, number, number];
type Face = "up" | "front" | "back" | "left" | "right";

/** Geometries are shared by size and kept for the life of the page. */
const cache = new Map<string, THREE.BufferGeometry>();
export const geo = (key: string, make: () => THREE.BufferGeometry) => { let g = cache.get(key); if (!g) cache.set(key, (g = make())); return g; };

/**
 * A box with bevelled edges in 44 triangles. The bevel borrows the normals of the faces beside it,
 * so it catches light like a machined radius without the cost of one.
 */
export const bevelBox = (w: number, h: number, d: number, r = 0.02) => geo(`b${w}|${h}|${d}|${r}`, () => {
  const half = [w / 2, h / 2, d / 2], b = Math.min(r, w * 0.45, h * 0.45, d * 0.45);
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  const sign = (c: number, a: number) => (c >> a & 1 ? 1 : -1);
  for (let c = 0; c < 8; c++) for (let a = 0; a < 3; a++) {
    const p = [0, 1, 2].map((i) => sign(c, i) * (i === a ? half[i] : half[i] - b));
    pos.push(...p); nor.push(...[0, 1, 2].map((i) => (i === a ? sign(c, a) : 0)));
    const [i, j] = a === 0 ? [2, 1] : a === 1 ? [0, 2] : [0, 1];
    uv.push(p[i] / (2 * half[i]) + 0.5, p[j] / (2 * half[j]) + 0.5);
  }
  const v = (i: number) => new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
  const tri = (i: number, j: number, k: number) => {
    const a = v(i), n = v(j).sub(a).cross(v(k).sub(a));
    if (n.dot(a.add(v(j)).add(v(k))) > 0) idx.push(i, j, k); else idx.push(i, k, j);
  };
  const quad = (i: number, j: number, k: number, l: number) => { tri(i, j, k); tri(i, k, l); };
  for (let a = 0; a < 3; a++) {
    const [e, f] = [(a + 1) % 3, (a + 2) % 3];
    for (const s of [0, 1]) { const c = (x: number, y: number) => ((s << a) | (x << e) | (y << f)) * 3 + a; quad(c(0, 0), c(1, 0), c(1, 1), c(0, 1)); }
    for (const x of [0, 1]) for (const y of [0, 1]) { const c0 = (x << e) | (y << f), c1 = c0 | (1 << a); quad(c0 * 3 + e, c1 * 3 + e, c1 * 3 + f, c0 * 3 + f); }
  }
  for (let c = 0; c < 8; c++) tri(c * 3, c * 3 + 1, c * 3 + 2);
  return raw(pos, nor, uv, idx);
});
function raw(pos: number[], nor: number[], uv: number[], idx: number[]) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/** A cylinder with softened rims. */
export const bevelCyl = (r: number, h: number, top = r, seg = 48) => geo(`c${r}|${h}|${top}|${seg}`, () => {
  const b = Math.min(0.03, h * 0.3, r * 0.3, Math.max(0.004, top * 0.3)), rings: [number, number, number, number][] = [[r - b, -h / 2, 0, -1], [r, -h / 2 + b, 1, 0], [top, h / 2 - b, 1, 0], [Math.max(0, top - b), h / 2, 0, 1]];
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  for (const [x, y, nr, ny] of rings) for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pos.push(c * x, y, s * x); nor.push(c * nr, ny, s * nr); uv.push(i / seg, y / h + 0.5); }
  const n = seg + 1;
  for (let k = 0; k < 3; k++) for (let i = 0; i < seg; i++) { const a = k * n + i, c = a + n; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  for (const [ring, y, ny] of [[0, -h / 2, -1], [3, h / 2, 1]] as const) { const m = pos.length / 3; pos.push(0, y, 0); nor.push(0, ny, 0); uv.push(0.5, 0.5); for (let i = 0; i < seg; i++) { const a = ring * n + i; if (ny > 0) idx.push(m, a + 1, a); else idx.push(m, a, a + 1); } }
  return raw(pos, nor, uv, idx);
});

export function roundRect(w: number, d: number, r: number, s: THREE.Path = new THREE.Shape(), x = 0, y = 0) {
  const a = x - w / 2, b = y - d / 2, c = x + w / 2, e = y + d / 2;
  s.moveTo(a + r, b); s.lineTo(c - r, b); s.absarc(c - r, b + r, r, -Math.PI / 2, 0, false); s.lineTo(c, e - r); s.absarc(c - r, e - r, r, 0, Math.PI / 2, false);
  s.lineTo(a + r, e); s.absarc(a + r, e - r, r, Math.PI / 2, Math.PI, false); s.lineTo(a, b + r); s.absarc(a + r, b + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
export type Hole = { w: number; d: number; r: number; x?: number; z?: number } | { r: number; x?: number; z?: number };
/** Rounded plate lying flat, cut with round or rounded holes, edges bevelled. The top face is at y = h / 2. */
export const plate = (w: number, d: number, h: number, r: number, holes: Hole[] = [], bev = 0.018) => geo(`p${w}|${d}|${h}|${r}|${bev}|${JSON.stringify(holes)}`, () => {
  const s = roundRect(w - bev * 2, d - bev * 2, Math.max(0.001, r - bev)) as THREE.Shape;
  for (const o of holes) { const p = new THREE.Path(); if ("w" in o) roundRect(o.w + bev * 2, o.d + bev * 2, o.r, p, o.x ?? 0, -(o.z ?? 0)); else p.absarc(o.x ?? 0, -(o.z ?? 0), o.r + bev, 0, Math.PI * 2, true); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: h - bev * 2, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: 14 });
  g.translate(0, 0, -h / 2 + bev).rotateX(-Math.PI / 2);
  return toCreasedNormals(g, 0.7);
});

/** Path with rounded corners. uv.x carries the real length. */
export function pipe(pts: V3[], r: number, fillet = 0.18, sides = 8) {
  return geo(`t${pts.join(";")}|${r}|${fillet}|${sides}`, () => {
    const v = pts.map((p) => new THREE.Vector3(...p)), path = new THREE.CurvePath<THREE.Vector3>();
    let from = v[0];
    for (let i = 1; i < v.length - 1; i++) {
      const a = v[i - 1].clone().sub(v[i]), b = v[i + 1].clone().sub(v[i]), k = Math.min(fillet, a.length() * 0.48, b.length() * 0.48);
      const p = v[i].clone().add(a.setLength(k)), q = v[i].clone().add(b.setLength(k));
      if (p.distanceTo(from) > 1e-4) path.add(new THREE.LineCurve3(from, p));
      path.add(new THREE.QuadraticBezierCurve3(p, v[i], q));
      from = q;
    }
    path.add(new THREE.LineCurve3(from, v[v.length - 1]));
    const len = path.getLength();
    const g = new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, Math.max(8, Math.min(120, Math.round(len * 16) + v.length * 5)), r, sides);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len);
    return g;
  });
}

const FACE: Record<Face, V3> = { up: [-Math.PI / 2, 0, 0], front: [0, 0, 0], back: [0, Math.PI, 0], left: [0, -Math.PI / 2, 0], right: [0, Math.PI / 2, 0] };

/** Collects parts and merges them by material, so a model with hundreds of parts costs a handful of draw calls. */
export class Builder {
  private parts = new Map<Mat, THREE.BufferGeometry[]>();
  private m = new THREE.Matrix4();

  /** Runs `fn` with its origin moved, and turned around y, x or z. */
  at(x: number, y: number, z: number, fn: () => void, ry = 0, rx = 0, rz = 0, s = 1) {
    const keep = this.m.clone();
    this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), new THREE.Vector3(s, s, s)));
    fn();
    this.m.copy(keep);
    return this;
  }
  add(m: Mat, g: THREE.BufferGeometry, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const c = new THREE.BufferGeometry();
    for (const n of ["position", "normal", "uv"]) c.setAttribute(n, g.attributes[n].clone());
    c.setIndex(g.index ? g.index.clone() : [...Array(g.attributes.position.count).keys()]);
    c.applyMatrix4(new THREE.Matrix4().multiplyMatrices(this.m, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))));
    const l = this.parts.get(m);
    if (l) l.push(c); else this.parts.set(m, [c]);
    return this;
  }
  box(m: Mat, w: number, h: number, d: number, x = 0, y = 0, z = 0, r = 0.02) { return this.add(m, bevelBox(w, h, d, r), x, y, z); }
  /** A box standing on y. */
  on(m: Mat, w: number, h: number, d: number, x = 0, y = 0, z = 0, r = 0.02) { return this.box(m, w, h, d, x, y + h / 2, z, r); }
  cyl(m: Mat, r: number, h: number, x = 0, y = 0, z = 0, axis: "x" | "y" | "z" = "y", top = r, seg = 40) { return this.add(m, bevelCyl(r, h, top, seg), x, y, z, axis === "z" ? Math.PI / 2 : 0, 0, axis === "x" ? -Math.PI / 2 : 0); }
  plate(m: Mat, w: number, d: number, h: number, r: number, x = 0, y = 0, z = 0, holes: Hole[] = []) { return this.add(m, plate(w, d, h, r, holes), x, y, z); }
  /** The same plate standing up and facing the viewer. */
  slab(m: Mat, w: number, h: number, t: number, r: number, x = 0, y = 0, z = 0, holes: Hole[] = []) { return this.add(m, plate(w, h, t, r, holes, Math.min(0.012, t / 3)), x, y, z, Math.PI / 2); }
  ring(m: Mat, r: number, t: number, x = 0, y = 0, z = 0, face: Face = "up", arc = Math.PI * 2) { const [rx, ry] = FACE[face]; return this.add(m, geo(`o${r}|${t}|${arc}`, () => new THREE.TorusGeometry(r, t, 12, 72, arc)), x, y, z, rx, ry); }
  ball(m: Mat, r: number, x = 0, y = 0, z = 0) { return this.add(m, geo(`s${r}`, () => new THREE.SphereGeometry(r, 36, 24)), x, y, z); }
  pipe(m: Mat, pts: V3[], r: number, fillet?: number) { return this.add(m, pipe(pts, r, fillet)); }
  extrude(m: Mat, id: string, shape: () => THREE.Shape[], depth: number, bev = 0.01, x = 0, y = 0, z = 0) {
    return this.add(m, geo(`e${id}|${depth}|${bev}`, () => toCreasedNormals(new THREE.ExtrudeGeometry(shape(), { depth: depth - bev * 2, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, bev), 0.6)), x, y, z);
  }
  /** A flat picture: a screen or a circuit board. */
  face(m: Mat, w: number, h: number, x: number, y: number, z: number, face: Face = "front") { const [rx, ry] = FACE[face]; return this.add(m, geo(`f${w}|${h}`, () => new THREE.PlaneGeometry(w, h)), x, y, z, rx, ry); }

  /** Printed text. `size` is the height of the line; long words shrink to `max`. */
  text(t: string, size: number, x: number, y: number, z: number, face: Face = "front", o: { m?: Mat; align?: "left" | "center" | "right"; max?: number } = {}) {
    const s = slot(t);
    let h = size, w = size * s.aspect;
    if (o.max && w > o.max) { h *= o.max / w; w = o.max; }
    const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
    for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) ? s.u1 : s.u0, uv.getY(i) ? s.v1 : s.v0);
    if (o.align !== "center") g.translate(o.align === "right" ? -w / 2 : w / 2, 0, 0);
    const [rx, ry] = FACE[face];
    return this.add(o.m ?? "print", g, x, y, z, rx, ry);
  }
  /** A technology's own mark, printed flat. */
  logo(id: string, size: number, x: number, y: number, z: number, face: Face = "front", m: Mat = "print") { return brandPath(id) || id === "vy" ? this.text(`logo:${id}`, size, x, y, z, face, { m, align: "center" }) : this; }

  /** Contact shadow around a footprint of w x d resting at height y. */
  shade(w: number, d: number, x = 0, y = 0, z = 0, soft = 0.22) {
    const X = [-w / 2 - soft, -w / 2 + soft * 0.3, w / 2 - soft * 0.3, w / 2 + soft], Z = [-d / 2 - soft, -d / 2 + soft * 0.3, d / 2 - soft * 0.3, d / 2 + soft];
    const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
    Z.forEach((zz, j) => X.forEach((xx, i) => { pos.push(xx, 0, zz); nor.push(0, 1, 0); uv.push(i % 3 ? 0 : 1, j % 3 ? 0 : 1); }));
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const a = j * 4 + i; idx.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); }
    return this.add("ao", raw(pos, nor, uv, idx), x, y + 0.004, z);
  }

  build() { return [...this.parts].map(([m, l]) => [m, l.length > 1 ? mergeGeometries(l)! : l[0]] as const); }
}

/** A logo as a solid object. */
export const logoShape = (id: string, size: number, depth: number) => geo(`l${id}|${size}|${depth}`, () => {
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${brandPath(id)}"/></svg>`), k = size / 24;
  const e = new THREE.ExtrudeGeometry(paths.flatMap((x) => x.toShapes()), { depth: depth / k, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 1, curveSegments: 8 });
  // A half turn rather than a mirror, so the faces keep pointing outwards.
  return e.translate(-12, -12, -depth / k / 2).rotateX(Math.PI).scale(k, k, k);
});
