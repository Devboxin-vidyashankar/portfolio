import { useRef, type ReactNode } from "react";
import * as THREE from "three";
import type { Builder, V3 } from "./build";
import { Cable, Model, Part, Rise } from "./kit";
import { Anchor, ease, Pick, useStageFrame, type Camera } from "./runtime";

/** A labelled component of a diagram. `tag` is where its callout starts, relative to the component. */
export interface Item {
  id: string; at: V3; make: (b: Builder) => void;
  w?: number; d?: number; ry?: number; tag?: V3; lead?: number;
  /** Slides forward when chosen, instead of lifting: for units mounted in a rack. */
  slide?: boolean;
}
export interface Link { pts: V3[]; r?: number; live?: boolean; /** Lit while one of these is chosen. */ of?: string[] }
export interface Spec {
  id: string; items: Item[]; links?: Link[];
  /** Everything that is not selectable. */
  set?: (b: Builder) => void;
  extra?: ReactNode;
  view: Camera;
}
interface Props {
  /** Chosen components, joined with commas. */
  active?: string;
  narrow?: boolean;
  /** Keeps the model on one side of a full-width stage, leaving the other for text. */
  side?: "left" | "right";
}

function Slide({ id, at, on, children }: { id: string; at: V3; on: boolean; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useStageFrame(() => { g.current!.position.z = ease(g.current!.position.z, on ? 0.34 : 0, 7); });
  return <group position={at}><Pick id={id}><group ref={g}>{children}</group></Pick></group>;
}

/** Draws a system from its description: components on the studio floor, joined by cables that light up with the selection. */
export function Diagram({ spec, active = "" }: { spec: Spec } & Props) {
  const on = new Set(active.split(","));
  return (
    <group>
      {spec.set && <Rise><Model id={`${spec.id}-set`} make={spec.set} /></Rise>}
      {spec.items.map((o, i) => {
        const model = <><Model id={`${spec.id}-${o.id}`} make={o.make} /><Anchor id={o.id} at={o.tag ?? [0, 1, 0]} lead={o.lead} side={o.slide} /></>;
        return (
          <Rise key={o.id} i={o.slide ? 1 : i * 0.7}>
            {o.slide ? <Slide id={o.id} at={o.at} on={on.has(o.id)}>{model}</Slide> : <Part id={o.id} at={o.at} ry={o.ry} w={o.w} d={o.d} on={on.has(o.id)}>{model}</Part>}
          </Rise>
        );
      })}
      {spec.links?.map((l, i) => <Cable key={i} pts={l.pts} r={l.r ?? 0.035} live={l.live || !!l.of?.some((x) => on.has(x))} />)}
      {spec.extra}
    </group>
  );
}

/** On narrow screens the camera goes to the chosen component. On wide ones it shows the whole system. */
export const viewOf = (spec: Spec) => ({ active, narrow, side }: Props): Camera => {
  const o = narrow ? spec.items.find((x) => x.id === active?.split(",")[0]) : undefined;
  if (!narrow) return side ? { ...spec.view, w: spec.view.w * 1.5, shift: [side === "right" ? 0.17 : -0.17, 0] } : spec.view;
  const [x, , z] = o?.at ?? [0, 0, 0];
  return { ...spec.view, w: 5.4, h: 4.6, look: [x, (o?.at[1] ?? 0) + (o?.tag?.[1] ?? 1) * 0.55, z], reach: Math.max(spec.view.w, spec.view.h) * 0.62, shift: undefined };
};
export const scene = (spec: Spec) => ({ C: (p: Props) => <Diagram spec={spec} {...p} />, view: viewOf(spec) });
