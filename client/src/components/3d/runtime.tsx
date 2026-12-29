import { createContext, useContext, useLayoutEffect, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StageEntry } from "./store";

export interface Camera {
  /** Turn and tilt of the view, in radians. */
  az: number;
  pol: number;
  /** Size of the area that has to stay in view, at any aspect ratio. */
  w: number;
  h: number;
  look?: [number, number, number];
  /** How much the camera swings while the section scrolls past. */
  sweep?: number;
  /** Height of the studio floor, which receives shadows. */
  floor?: number;
  /** Moves the picture sideways and up, as a share of the stage, so a full-width stage can leave room for text. */
  shift?: [number, number];
  /** Slow swing of the camera while nothing happens. */
  drift?: number;
  /** Half the area covered by the key light's shadow. Defaults to a size that fits the view. */
  reach?: number;
}

/** Per-stage state read by scenes on every frame. */
export interface Runtime {
  entry: StageEntry;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  key: THREE.DirectionalLight | null;
  fill: { sky: THREE.HemisphereLight | null; rim: THREE.DirectionalLight | null; side: THREE.DirectionalLight | null };
  visible: boolean;
  rect: { left: number; top: number; width: number; height: number };
  /** 0 when the stage is centred on screen, about -1 above and 1 below. */
  progress: number;
  pointer: THREE.Vector2;
  anchors: Map<string, THREE.Object3D>;
  view: Camera;
  /** The view currently shown. It eases toward `view`, so changing the view moves the camera. */
  now: { az: number; pol: number; w: number; h: number; x: number; y: number; z: number; sx: number; sy: number } | null;
  /** Seconds since the scene was first seen. */
  age: number;
  /** Eased copies of the orbit values. */
  eased: { az: number; pol: number; zoom: number };
}

/** Time shared by all scenes. `t` stands still with reduced motion, `ease` then jumps straight to its target. */
export const clock = { t: 0, dt: 0, still: false };
export const ease = (from: number, to: number, speed = 6) => (clock.still ? to : THREE.MathUtils.damp(from, to, speed, clock.dt));

export const StageContext = createContext<Runtime>(null!);
export const useStage = () => useContext(StageContext);

/** useFrame that sleeps while the stage is off screen. */
export function useStageFrame(fn: (rt: Runtime) => void) {
  const rt = useStage();
  useFrame(() => { if (rt.visible) fn(rt); });
}

/** Position that a page element with data-node={id} follows. */
export function Anchor({ id, at = [0, 0, 0], lead, side }: { id: string; at?: [number, number, number]; /** Length of the callout line in rem. */ lead?: number; /** Callout runs to the right instead of up. */ side?: boolean }) {
  const rt = useStage();
  const ref = useRef<THREE.Object3D>(null);
  useLayoutEffect(() => {
    const o = ref.current!;
    rt.anchors.set(id, o);
    return () => { if (rt.anchors.get(id) === o) rt.anchors.delete(id); };
  }, [rt, id]);
  return <object3D ref={ref} position={at} userData={{ lead, side }} />;
}

/** Marks everything inside as one clickable part. */
export const Pick = ({ id, children }: { id: string; children: ReactNode }) => <group userData={{ pick: id }}>{children}</group>;
