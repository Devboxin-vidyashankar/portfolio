import { useEffect, useLayoutEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/utils/cn";
import { kick, stages, type SceneName, type StageEntry } from "./store";

interface Props {
  scene: SceneName;
  /** Scene inputs. Compared by value, so inline objects are fine. */
  props?: Record<string, unknown>;
  onPick?: (id: string) => void;
  onHover?: (id: string | null) => void;
  /** Lets the visitor turn the model. Vertical swipes still scroll the page. */
  drag?: boolean;
  className?: string;
  /** Elements with data-node="id" follow the matching anchor inside the 3D scene. */
  children?: ReactNode;
}

/** Pictures of the scene for browsers without WebGL. They stay hidden otherwise, and a hidden lazy image is never downloaded. Made by scripts/stills.mjs. */
const Still = ({ scene, side }: { scene: string; side?: unknown }) => (
  <span aria-hidden className={cn("gl-fallback absolute inset-0 [mask-image:linear-gradient(transparent,black_8%,black_92%,transparent)]", side === "right" ? "left-[34%]" : side === "left" && "right-[34%]")}>
    {(["light", "dark"] as const).map((t) => <img key={t} src={`/images/scenes/${scene.replace(":", "-")}-${t}.webp`} alt="" loading="lazy" className={cn("size-full object-contain", t === "light" ? "dark:hidden" : "hidden dark:block")} />)}
  </span>
);

/** A window in the page onto a scene drawn by the shared canvas. */
export function Stage({ scene, props = {}, onPick, onHover, drag = false, className, children }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const entry = useRef<StageEntry | null>(null);
  const start = useRef<{ x: number; y: number; az: number; pol: number } | null>(null);
  const key = JSON.stringify(props);

  useLayoutEffect(() => {
    const e = stages.add({ el: el.current!, scene, props, drag });
    entry.current = e;
    const io = new IntersectionObserver(([i]) => { if (i.isIntersecting && !e.near) stages.update(e, { near: true }); }, { rootMargin: "70% 0px" });
    io.observe(el.current!);
    return () => { io.disconnect(); stages.remove(e); entry.current = null; };
    // Props are kept current by the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);
  useEffect(() => { if (entry.current) stages.update(entry.current, { props }); /* compared by value */ }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (entry.current) Object.assign(entry.current, { onPick, onHover }); });

  const move = (ev: PointerEvent) => {
    const s = start.current, e = entry.current;
    if (!s || !e) return;
    e.orbit.az = Math.max(-0.9, Math.min(0.9, s.az - (ev.clientX - s.x) * 0.006));
    if (ev.pointerType !== "touch") e.orbit.pol = Math.max(-0.45, Math.min(0.35, s.pol - (ev.clientY - s.y) * 0.004));
    kick();
  };
  const dragProps = drag && {
    onPointerDown: (ev: PointerEvent) => { if (ev.button === 0 && entry.current) start.current = { x: ev.clientX, y: ev.clientY, az: entry.current.orbit.az, pol: entry.current.orbit.pol }; },
    onPointerMove: move,
    onPointerUp: () => { start.current = null; },
    onPointerCancel: () => { start.current = null; },
    onPointerLeave: () => { start.current = null; },
  };
  return <div ref={el} data-stage={scene} {...dragProps} className={cn("relative", drag && "touch-pan-y cursor-grab select-none active:cursor-grabbing", className)}><Still scene={scene} side={props.side} />{children}</div>;
}

/** View controls for a draggable stage, usable without a pointer. */
export function viewControls(container: HTMLElement | null) {
  const e = stages.get().find((x) => x.el === container?.querySelector("[data-stage]") || x.el === container);
  return {
    turn: (d: number) => { if (e) { e.orbit.az = Math.max(-0.9, Math.min(0.9, e.orbit.az + d)); kick(); } },
    zoom: (f: number) => { if (e) { e.orbit.zoom = Math.max(0.75, Math.min(1.7, e.orbit.zoom * f)); kick(); } },
    reset: () => { if (e) { Object.assign(e.orbit, { az: 0, pol: 0, zoom: 1 }); kick(); } },
  };
}
