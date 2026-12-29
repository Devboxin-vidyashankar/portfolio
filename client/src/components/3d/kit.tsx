import { memo, useMemo, useRef, type ReactNode } from "react";
import type { ThreeElements } from "@react-three/fiber";
import * as THREE from "three";
import { Builder, geo, logoShape, pipe, type V3 } from "./build";
import { cables, mat, type Mat } from "./materials";
import { clock, ease, Pick, useStage, useStageFrame } from "./runtime";

export type { V3 } from "./build";
type G = Omit<ThreeElements["group"], "ref" | "id">;

const models = new Map<string, ReturnType<Builder["build"]>>();
const silent = new Set(["ao", "print", "printw", "printb", "glass", "led", "ledg", "ledw"]);
/** A model described in code, built once and kept. One mesh per material. Its placement is fixed: move it with a parent group. */
export const Model = memo(function Model({ id, make, ...p }: G & { id: string; make: (b: Builder) => void }) {
  const parts = useMemo(() => {
    let m = models.get(id);
    if (!m) { const b = new Builder(); make(b); models.set(id, (m = b.build())); }
    return m;
    // A model never changes under the same id.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return (
    <group {...p}>
      {parts.map(([m, g]) => <mesh key={m} geometry={g} material={mat(m)} castShadow={!silent.has(m)} receiveShadow={!m.startsWith("led") && m !== "ao"} renderOrder={m === "ao" ? 1 : m.startsWith("print") ? 2 : m === "glass" || m === "smoke" ? 3 : 0} />)}
    </group>
  );
}, (a, b) => a.id === b.id && a.visible === b.visible);

/** Slow vertical drift. */
export function Float({ amp = 0.05, seed = 0, children, ...p }: G & { amp?: number; seed?: number; children?: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useStageFrame(() => { ref.current!.position.y = Math.sin(clock.t * 0.8 + seed * 1.7) * amp; });
  return <group {...p}><group ref={ref}>{children}</group></group>;
}
export function Spin({ speed = 0.5, axis = "y", children, ...p }: G & { speed?: number; axis?: "x" | "y" | "z"; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useStageFrame(() => { ref.current!.rotation[axis] = clock.t * speed; });
  return <group {...p}><group ref={ref}>{children}</group></group>;
}
/** Parts settle into place one after another when a scene first appears. */
export function Rise({ i = 0, from = 0.7, children, ...p }: G & { i?: number; from?: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null), rt = useStage();
  const k = useRef(0);
  useStageFrame(() => {
    if (clock.still) k.current = 1; else if (rt.age > 0.12 * i) k.current = ease(k.current, 1, 5);
    const g = ref.current!; g.visible = k.current > 0.004; g.position.y = (1 - k.current) * from; g.scale.setScalar(0.9 + 0.1 * k.current);
  });
  return <group {...p}><group ref={ref}>{children}</group></group>;
}

/** A connection along straight runs with rounded corners. Signals travel from the first point to the last. */
export const Cable = ({ pts, r = 0.028, live = false, fillet = 0.2 }: { pts: V3[]; r?: number; live?: boolean; fillet?: number }) => <mesh geometry={pipe(pts, r, fillet)} material={live ? cables.live : cables.idle} castShadow receiveShadow />;

export const Logo = ({ id, size = 0.5, depth = 0.08, m = "blue", ...p }: Omit<ThreeElements["mesh"], "ref" | "id"> & { id: string; size?: number; depth?: number; m?: Mat }) => <mesh geometry={logoShape(id, size, depth)} material={mat(m)} castShadow receiveShadow {...p} />;

/** Small lights moving along a path, for things that travel through the air. */
export function Motes({ path, n = 5, r = 0.04, speed = 0.08, m = "led" }: { path: (t: number, out: THREE.Vector3) => void; n?: number; r?: number; speed?: number; m?: Mat }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), m: new THREE.Matrix4() }), []);
  useStageFrame(() => {
    for (let i = 0; i < n; i++) { path((clock.t * speed + i / n) % 1, tmp.v); ref.current!.setMatrixAt(i, tmp.m.makeTranslation(tmp.v)); }
    ref.current!.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo(`mote${r}`, () => new THREE.SphereGeometry(r, 14, 10)), mat(m), n]} frustumCulled={false} />;
}

/** One selectable component: it lifts when chosen, and a light bar comes on beneath it. */
export function Part({ id, at, on = false, dim = false, w = 1, d = 1, lift = 0.16, ry = 0, children }: { id: string; at: V3; on?: boolean; dim?: boolean; w?: number; d?: number; lift?: number; ry?: number; children: ReactNode }) {
  const g = useRef<THREE.Group>(null), bar = useRef<THREE.Group>(null);
  useStageFrame(() => {
    g.current!.position.y = ease(g.current!.position.y, on ? lift : 0, 8);
    g.current!.scale.setScalar(ease(g.current!.scale.x, dim ? 0.94 : 1, 8));
    const s = ease(bar.current!.scale.x, on ? 1 : 0.001, 8);
    bar.current!.scale.set(s, 1, s); bar.current!.visible = s > 0.02;
  });
  return (
    <group position={at} rotation-y={ry}>
      <group ref={bar} scale={0.001}>{w > 0 && <Model id={`halo${w}|${d}`} make={(b) => { b.plate("led", w + 0.1, d + 0.1, 0.02, 0.09, 0, 0.014, 0, [{ w: w - 0.02, d: d - 0.02, r: 0.05 }]); }} />}</group>
      <Pick id={id}><group ref={g}>{children}</group></Pick>
    </group>
  );
}
